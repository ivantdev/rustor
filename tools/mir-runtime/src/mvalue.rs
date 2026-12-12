//! Interpreting memory as Rust data types

use miri::{
    AllocKind, AllocMap, CheckInAllocMsg, Immediate, InterpErrorInfo, InterpErrorKind,
    InterpResult, MPlaceTy, MemPlaceMeta, MemoryKind, OpTy, Projectable, UndefinedBehaviorInfo,
    interp_ok,
};
use rustc_abi::{FieldIdx, FieldsShape, Size};
use rustc_apfloat::Float;
use rustc_middle::ty::{AdtKind, Ty, TyKind, TypingEnv, layout::TyAndLayout};
use rustc_type_ir::FloatTy;
use serde::{Deserialize, Serialize};

use super::{
    miri_utils::{OpTyExt, locate_address_in_type},
    step::VisEvaluator,
};

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(tag = "type", content = "value")]
pub enum MMemorySegment {
    Stack { frame: usize, local: String },
    Heap { index: usize },
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(tag = "type", content = "value")]
pub enum MPathSegment {
    Field(usize),
    Index(usize),
    Subslice(usize, usize),
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct MPath {
    segment: MMemorySegment,
    parts: Vec<MPathSegment>,
}

#[derive(Serialize, Deserialize, Debug, PartialEq)]
#[serde(tag = "type", content = "value")]
pub enum Abbreviated<T> {
    All(Vec<T>),
    Only(Vec<T>, Box<T>),
}

impl<T> Abbreviated<T> {
    pub fn new<'tcx>(
        n: u64,
        mut mk: impl FnMut(u64) -> InterpResult<'tcx, T>,
    ) -> InterpResult<'tcx, Self> {
        // Capture every element for local exploration. Each `mk` visit still
        // consumes the existing 10_000-node observer budget; trace/time limits
        // remain enforced by the evaluator. Never pretend a sample is complete.
        let elts = (0..n).map(&mut mk).collect::<InterpResult<'_, Vec<_>>>()?;
        interp_ok(Abbreviated::All(elts))
    }

    pub fn map<U>(self, f: impl Fn(T) -> U) -> Abbreviated<U> {
        match self {
            Abbreviated::All(v) => Abbreviated::All(v.into_iter().map(f).collect()),
            Abbreviated::Only(initial, last) => {
                Abbreviated::Only(initial.into_iter().map(&f).collect(), Box::new(f(*last)))
            }
        }
    }
}

// This type mirrors MHeapAllocKind, except it's allowed to store
// non-serializable stuff from the compiler.
#[derive(Copy, Clone)]
enum HeapAllocKind<'tcx> {
    String { len: u64 },
    Vec { len: u64, el_ty: TyAndLayout<'tcx> },
    Box,
}

#[derive(Serialize, Deserialize, Debug, PartialEq, Copy, Clone)]
#[serde(tag = "type", content = "value")]
pub enum MHeapAllocKind {
    String { len: u64 },
    Vec { len: u64 },
    Box,
}

impl From<HeapAllocKind<'_>> for MHeapAllocKind {
    fn from(value: HeapAllocKind<'_>) -> Self {
        match value {
            HeapAllocKind::String { len } => MHeapAllocKind::String { len },
            HeapAllocKind::Vec { len, .. } => MHeapAllocKind::Vec { len },
            HeapAllocKind::Box => MHeapAllocKind::Box,
        }
    }
}

#[derive(Serialize, Deserialize, Debug, PartialEq)]
#[serde(tag = "type", content = "value")]
pub enum MValue {
    // Primitives
    Bool(bool),
    Char(usize),
    Uint(#[serde(serialize_with = "numeric_string")] u128),
    Int(#[serde(serialize_with = "numeric_string")] i128),
    Float(#[serde(serialize_with = "numeric_string")] f64),
    FnPtr,

    // Composites
    Tuple(Vec<MValue>),
    Array(Abbreviated<MValue>),
    Adt {
        name: String,
        variant: Option<String>,
        fields: Vec<(String, MValue)>,
        alloc_kind: Option<MHeapAllocKind>,
    },
    Pointer {
        path: MPath,
        range: Option<u64>,
    },

    Unallocated {
        alloc_id: Option<usize>,
    },
}

struct Reader<'a, 'tcx> {
    depth: usize,
    nodes: usize,
    ev: &'a VisEvaluator<'tcx>,
    heap_alloc_kinds: Vec<HeapAllocKind<'tcx>>,
}

impl<'tcx> Reader<'_, 'tcx> {
    fn get_path_segments(
        &mut self,
        alloc_size: Size,
        alloc_layout: TyAndLayout<'tcx>,
        mplace: MPlaceTy<'tcx>,
        target: Size,
    ) -> InterpResult<'tcx, Vec<MPathSegment>> {
        let segments =
            locate_address_in_type(&self.ev.ecx, alloc_layout, alloc_size, mplace, target)?;
        interp_ok(
            segments
                .into_iter()
                .map(|segment| self.ev.place_elem_to_path_segment(segment))
                .collect(),
        )
    }

    fn read_alloc(&mut self, base: miri::MPlaceTy<'tcx>) -> InterpResult<'tcx, MValue> {
        let el_ty = base.layout.ty;
        let stride = base.layout.size;
        // A collection's layout applies to its buffer, not to allocations
        // owned by its elements (e.g. Vec<Rc<RefCell<Node>>>).
        let kind = self.heap_alloc_kinds.pop();
        let result = (|| {
            interp_ok(match kind {
                Some(HeapAllocKind::String { len }) => {
                    let array = self.read_array(base, stride, len, el_ty)?;
                    let MValue::Array(values) = array else {
                        unreachable!()
                    };
                    MValue::Array(values.map(|el| {
                        let MValue::Uint(c) = el else { unreachable!() };
                        MValue::Char(c as usize)
                    }))
                }
                Some(HeapAllocKind::Vec { len, el_ty }) => {
                    self.read_array(base, el_ty.layout.size, len, el_ty.ty)?
                }
                Some(HeapAllocKind::Box) | None => self.read(&OpTy::from(base))?,
            })
        })();
        if let Some(kind) = kind {
            self.heap_alloc_kinds.push(kind);
        }
        result
    }

    /// Reads a pointer, registering the pointed data for later use.
    fn read_pointer(&mut self, mplace: miri::MPlaceTy<'tcx>) -> InterpResult<'tcx, MValue> {
        log::trace!("reading pointer: {mplace:?}");

        // Determine the base allocation from the mplace's provenance
        // Empty collections, Weak::new and iterator sentinels can have a valid
        // non-null pointer without backing storage. Observation must not dereference it.
        let Ok((alloc_id, offset, _)) = self.ev.ecx.ptr_try_get_alloc_id(mplace.ptr(), 0) else {
            return interp_ok(MValue::Unallocated { alloc_id: None });
        };
        let alloc_info = self.ev.ecx.get_alloc_info(alloc_id);

        if matches!(alloc_info.kind, AllocKind::Dead) {
            return interp_ok(MValue::Unallocated {
                alloc_id: Some(alloc_id.0.get() as usize),
            });
            // log::warn!("Reading a dead allocation");
        }

        // Check if we have seen this allocation before
        let alloc_discovered = self
            .ev
            .memory_map
            .borrow()
            .place_to_loc
            .contains_key(&alloc_id);

        if !alloc_discovered {
            // Compiler globals and function pointers are not dynamic heap objects.
            // They may not be materialized in alloc_map at all.
            let Some((memory_kind, _)) = self.ev.ecx.memory.alloc_map().get(alloc_id) else {
                return interp_ok(MValue::Unallocated {
                    alloc_id: Some(self.ev.remap_alloc_id(alloc_id)),
                });
            };
            let mut memory_map = self.ev.memory_map.borrow_mut();
            let (segment, layout, heap_index) = match memory_kind {
                MemoryKind::Stack => {
                    let Some((frame, local, layout)) =
                        memory_map.stack_slots.get(&alloc_id).cloned()
                    else {
                        drop(memory_map);
                        return interp_ok(MValue::Unallocated {
                            alloc_id: Some(self.ev.remap_alloc_id(alloc_id)),
                        });
                    };
                    (MMemorySegment::Stack { frame, local }, layout, None)
                }
                MemoryKind::Machine(..) => {
                    let index = memory_map.heap.locations.len();
                    memory_map
                        .heap
                        .locations
                        .push(MValue::Unallocated { alloc_id: None });
                    memory_map
                        .heap
                        .ids
                        .push(format!("heap:{}", alloc_id.0.get()));
                    let layout = match self.heap_alloc_kinds.last() {
                        Some(HeapAllocKind::Vec { el_ty, .. }) => *el_ty,
                        _ => mplace.layout,
                    };
                    (MMemorySegment::Heap { index }, layout, Some(index))
                }
                _ => {
                    drop(memory_map);
                    return interp_ok(MValue::Unallocated {
                        alloc_id: Some(self.ev.remap_alloc_id(alloc_id)),
                    });
                }
            };
            // Register before following children: Rc/Weak graphs can point back
            // into the allocation currently being observed. Release the map borrow
            // across recursion, then fill the reserved slot exactly once.
            memory_map.place_to_loc.insert(alloc_id, (segment, layout));
            drop(memory_map);
            if let Some(index) = heap_index {
                // A leaked string may first be reached through an exhausted
                // iterator's zero-length tail. Capture its backing allocation,
                // rather than treating that first view as the entire buffer.
                let value = if self.heap_alloc_kinds.is_empty()
                    && matches!(mplace.layout.ty.kind(), TyKind::Str | TyKind::Slice(_))
                {
                    let element = match mplace.layout.ty.kind() {
                        TyKind::Slice(element) => *element,
                        _ => self.ev.ecx.tcx.types.u8,
                    };
                    let layout = self.ev.ecx.layout_of(element)?;
                    let stride = layout.size;
                    let start = mplace
                        .ptr()
                        .wrapping_signed_offset(-(offset.bytes() as i64), &self.ev.ecx);
                    let base = self.ev.ecx.ptr_to_mplace(start.into(), layout);
                    let len = if stride.bytes() == 0 {
                        match mplace.meta() {
                            MemPlaceMeta::Meta(len) => len.to_u64()?,
                            _ => 0,
                        }
                    } else {
                        alloc_info.size.bytes() / stride.bytes()
                    };
                    self.read_array(base, stride, len, element)?
                } else {
                    self.read_alloc(mplace.clone())?
                };
                self.ev.memory_map.borrow_mut().heap.locations[index] = value;
            }
        }

        let (segment, alloc_layout) = self.ev.memory_map.borrow().place_to_loc[&alloc_id].clone();

        // The pointer could point anywhere inside the allocation, so we use
        // `get_path_segments` to reverse-engineer a path from the memory location.
        let meta = mplace.meta();
        let parts = self.get_path_segments(alloc_info.size, alloc_layout, mplace, offset)?;
        let path = MPath { segment, parts };

        let range = match meta {
            MemPlaceMeta::Meta(meta) => Some(meta.to_u64()?),
            MemPlaceMeta::None => None,
        };

        interp_ok(MValue::Pointer { path, range })
    }

    fn read_array(
        &mut self,
        base: MPlaceTy<'tcx>,
        stride: Size,
        len: u64,
        el_ty: Ty<'tcx>,
    ) -> InterpResult<'tcx, MValue> {
        let read = |i: u64| {
            let offset = stride * i;
            let layout = self.ev.ecx.layout_of(el_ty)?;
            let offset_place = base.offset(offset, layout, &self.ev.ecx)?;
            self.read(&offset_place.into())
        };
        let values = Abbreviated::new(len, read)?;
        interp_ok(MValue::Array(values))
    }

    fn read_vec_len(&mut self, op: &OpTy<'tcx>) -> InterpResult<'tcx, Option<u64>> {
        let (_, len) = op.field_by_name("len", &self.ev.ecx)?;
        let len = match self.read(&len).unwrap() {
            MValue::Unallocated { .. } => return interp_ok(None),
            MValue::Uint(len) => len as u64,
            _ => unreachable!(),
        };
        interp_ok(Some(len))
    }

    fn read(&mut self, op: &OpTy<'tcx>) -> InterpResult<'tcx, MValue> {
        self.depth += 1;
        self.nodes += 1;
        if self.depth > 64 || self.nodes > 10000 {
            miri::throw_unsup_format!("RUSTOR_LIMIT: value complexity");
        }
        let result = self.read_inner(op).report_err();
        self.depth -= 1;
        match result {
            Ok(value) => interp_ok(value),
            Err(error) => match error.into_kind() {
                InterpErrorKind::UndefinedBehavior(UndefinedBehaviorInfo::InvalidUninitBytes(
                    ..,
                )) => interp_ok(MValue::Unallocated { alloc_id: None }),
                other => Err(InterpErrorInfo::from(other)).into(),
            },
        }
    }

    fn read_inner(&mut self, op: &OpTy<'tcx>) -> InterpResult<'tcx, MValue> {
        let ecx = &self.ev.ecx;
        let tcx = ecx.tcx;
        let ty = op.layout.ty;

        let result = match ty.kind() {
            _ if ty.is_box() => {
                self.heap_alloc_kinds.push(HeapAllocKind::Box);
                let unique = ecx.project_field(op, FieldIdx::from_usize(0))?;
                let result = self.read(&unique)?;
                self.heap_alloc_kinds.pop();
                MValue::Adt {
                    name: "Box".into(),
                    variant: None,
                    fields: vec![("0".into(), result)],
                    alloc_kind: Some(MHeapAllocKind::Box),
                }
            }

            TyKind::Tuple(tys) => {
                let fields = (0..tys.len())
                    .map(|i| {
                        let field_op = ecx.project_field(op, FieldIdx::from_usize(i))?;
                        self.read(&field_op)
                    })
                    .collect::<InterpResult<'tcx, Vec<_>>>()?;

                MValue::Tuple(fields)
            }

            TyKind::Adt(adt_def, args) => {
                let def_id = adt_def.did();
                let name = tcx.item_name(def_id).to_ident_string();

                macro_rules! process_fields {
                    ($op:expr, $fields:expr) => {{
                        let mut fields = Vec::new();
                        for (i, field) in $fields.enumerate() {
                            let field_op = ecx.project_field($op, FieldIdx::from_usize(i))?;

                            let field_val = self.read(&field_op)?;
                            fields.push((field.name.to_ident_string(), field_val));
                        }
                        fields
                    }};
                }

                match adt_def.adt_kind() {
                    AdtKind::Struct => {
                        let mut alloc_kind = None;
                        match name.as_str() {
                            "String"
                                if !tcx.is_diagnostic_item(
                                    rustc_span::Symbol::intern("String"),
                                    adt_def.did(),
                                ) => {}
                            "String"
                                if let (_, vec) = op.field_by_name("vec", ecx)?
                                    && let Some(len) = self.read_vec_len(&vec)? =>
                            {
                                alloc_kind = Some(HeapAllocKind::String { len });
                            }

                            "Vec"
                                if !tcx.is_diagnostic_item(
                                    rustc_span::Symbol::intern("Vec"),
                                    adt_def.did(),
                                ) => {}
                            "Vec"
                                if let Some(len) = self.read_vec_len(op)?
                                    && !matches!(
                                        self.heap_alloc_kinds.last(),
                                        Some(HeapAllocKind::String { .. })
                                    ) =>
                            {
                                let el_ty = args[0].expect_ty();
                                let el_ty = tcx
                                    .layout_of(
                                        TypingEnv::fully_monomorphized().as_query_input(el_ty),
                                    )
                                    .unwrap();
                                alloc_kind = Some(HeapAllocKind::Vec { len, el_ty });
                            }

                            _ => {}
                        };

                        if let Some(kind) = alloc_kind {
                            self.heap_alloc_kinds.push(kind);
                        }

                        let fields = process_fields!(op, adt_def.all_fields());

                        if alloc_kind.is_some() {
                            self.heap_alloc_kinds.pop();
                        }

                        MValue::Adt {
                            name,
                            variant: None,
                            fields,
                            alloc_kind: alloc_kind.map(Into::into),
                        }
                    }
                    AdtKind::Enum => {
                        let variant_idx = ecx.read_discriminant(op)?;
                        let casted = ecx.project_downcast(op, variant_idx)?;
                        let variant_def = adt_def.variant(variant_idx);
                        let variant = variant_def.name.to_ident_string();

                        let fields = process_fields!(&casted, variant_def.fields.iter());

                        MValue::Adt {
                            name,
                            variant: Some(variant),
                            fields,
                            alloc_kind: None,
                        }
                    }
                    _ => todo!(),
                }
            }

            // TyKind::is_primitive
            TyKind::Bool | TyKind::Char | TyKind::Int(_) | TyKind::Uint(_) | TyKind::Float(_) => {
                let imm = match ecx.read_immediate(op).report_err() {
                    Ok(imm) => imm,

                    // It's possible to read uninitialized data if a data structure
                    // is partially initialized, e.g. a tuple `(a, b)` where only `a`
                    // is initialized. Therefore we have to handle this case by returning
                    // MValue::Unallocated instead of throwing an error.
                    Err(e) => match e.into_kind() {
                        InterpErrorKind::UndefinedBehavior(
                            UndefinedBehaviorInfo::InvalidUninitBytes(..),
                        ) => return interp_ok(MValue::Unallocated { alloc_id: None }),
                        e => return Err(InterpErrorInfo::from(e)).into(),
                    },
                };
                let Immediate::Scalar(scalar) = &*imm else {
                    unreachable!()
                };
                match ty.kind() {
                    TyKind::Bool => MValue::Bool(scalar.to_bool()?),
                    TyKind::Char => MValue::Char(scalar.to_char()? as usize),
                    TyKind::Uint(uty) => MValue::Uint(match uty.bit_width() {
                        Some(width) => scalar.to_uint(Size::from_bits(width))?,
                        None => scalar.to_target_usize(ecx)? as u128,
                    }),
                    TyKind::Int(ity) => MValue::Int(match ity.bit_width() {
                        Some(width) => scalar.to_int(Size::from_bits(width))?,
                        None => scalar.to_target_isize(ecx)? as i128,
                    }),
                    TyKind::Float(fty) => MValue::Float(match fty {
                        FloatTy::F32 => f32::from_bits(scalar.to_f32()?.to_bits() as u32) as f64,
                        FloatTy::F64 => f64::from_bits(scalar.to_f64()?.to_bits() as u64),
                        FloatTy::F16 | FloatTy::F128 => unimplemented!(),
                    }),
                    _ => unreachable!(),
                }
            }

            TyKind::Array(el_ty, _) => {
                let base = op.assert_mem_place();
                let FieldsShape::Array { stride, count } = base.layout.layout.fields() else {
                    unreachable!()
                };
                self.read_array(base, *stride, *count, *el_ty)?
            }

            TyKind::Str | TyKind::Slice(_) => {
                let base = op.assert_mem_place();
                let MemPlaceMeta::Meta(length) = base.meta() else {
                    unreachable!()
                };
                let len = length.to_u64()?;
                let el_ty = match op.layout.ty.kind() {
                    TyKind::Slice(el_ty) => *el_ty,
                    _ => tcx.types.u8,
                };
                let stride = ecx.layout_of(el_ty)?.size;
                self.read_array(base, stride, len, el_ty)?
            }

            TyKind::FnPtr(..) => {
                // let imm_ty = ecx.read_immediate(op)?;
                MValue::FnPtr
            }

            TyKind::Ref(..) | TyKind::RawPtr(..) => {
                let imm_ty = ecx.read_immediate(op)?;
                let mplace = ecx.imm_ptr_to_mplace(&imm_ty)?;
                if let Some((size, _)) = ecx.size_and_align_of_val(&mplace)?
                    && ecx
                        .check_ptr_access(mplace.ptr(), size, CheckInAllocMsg::MemoryAccess)
                        .report_err()
                        .is_err()
                {
                    let alloc_id = match ecx
                        .ptr_get_alloc_id(mplace.ptr(), mplace.layout().size.bytes() as i64)
                        .report_err()
                    {
                        Ok((alloc_id, _, _)) => Some(self.ev.remap_alloc_id(alloc_id)),
                        Err(_) => None,
                    };
                    return interp_ok(MValue::Unallocated { alloc_id });
                }
                self.read_pointer(mplace)?
            }

            TyKind::Closure(def_id, substs) => {
                let closure = substs.as_closure();
                let name = self.ev.fn_name(*def_id);

                let upvar_names = match def_id.as_local() {
                    Some(def_id) => {
                        let captures = tcx.closure_captures(def_id);
                        captures
                            .iter()
                            .map(|capture| capture.var_ident.to_string())
                            .collect()
                    }
                    None => vec![String::from("(tmp)"); closure.upvar_tys().len()],
                };

                let env_ty = closure.tupled_upvars_ty();
                let mut env_op = op.clone();
                env_op.layout.ty = env_ty;
                let MValue::Tuple(env) = self.read(&env_op)? else {
                    unreachable!()
                };
                let fields = upvar_names.into_iter().zip(env).collect();

                MValue::Adt {
                    name,
                    variant: None,
                    fields,
                    alloc_kind: None,
                }
            }

            TyKind::Pat(ty, _) => {
                let layout = ecx.layout_of(*ty)?;
                let inner = op.transmute(layout, ecx)?;
                self.read(&inner)?
            }

            kind => todo!("{:?} / {:?}", op, kind),
        };

        interp_ok(result)
    }
}

impl<'tcx> VisEvaluator<'tcx> {
    pub(super) fn read(&self, op: &OpTy<'tcx>) -> InterpResult<'tcx, MValue> {
        Reader {
            depth: 0,
            nodes: 0,
            ev: self,
            heap_alloc_kinds: Vec::new(),
        }
        .read(op)
    }
}

fn numeric_string<S: serde::Serializer, T: std::fmt::Display>(
    value: &T,
    serializer: S,
) -> Result<S::Ok, S::Error> {
    serializer.serialize_str(&value.to_string())
}
