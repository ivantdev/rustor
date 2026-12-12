use miri::{InterpCx, InterpResult, MPlaceTy, Machine, OpTy, Projectable, interp_ok};
use rustc_abi::{FieldIdx, FieldsShape, Size};
use rustc_middle::{
    mir::{Local, PlaceElem},
    ty::{FieldDef, TyKind, layout::TyAndLayout},
};

pub trait OpTyExt<'tcx, M: Machine<'tcx>>: Sized {
    fn field_by_name(
        &self,
        name: &str,
        ecx: &InterpCx<'tcx, M>,
    ) -> InterpResult<'tcx, (&FieldDef, Self)>;
}

impl<'tcx, M> OpTyExt<'tcx, M> for OpTy<'tcx>
where
    M: Machine<'tcx>,
    Self: Projectable<'tcx, M::Provenance>,
{
    fn field_by_name(
        &self,
        name: &str,
        ecx: &InterpCx<'tcx, M>,
    ) -> InterpResult<'tcx, (&FieldDef, Self)> {
        let adt_def = self.layout.ty.ty_adt_def().unwrap();
        let (i, field) = adt_def
            .all_fields()
            .enumerate()
            .find(|(_, field)| field.name.as_str() == name)
            .unwrap_or_else(|| {
                panic!(
                    "Could not find field with name `{name}` out of fields: {:?}",
                    adt_def
                        .all_fields()
                        .map(|field| field.name)
                        .collect::<Vec<_>>()
                )
            });
        let field_op = ecx.project_field(self, FieldIdx::from_usize(i))?;
        interp_ok((field, field_op))
    }
}

// Resolve actual compiler field offsets and the active enum variant. Rust structs
// may reorder fields; declaration-order sizes are not a memory layout.
pub fn locate_address_in_type<'tcx>(
    ecx: &InterpCx<'tcx, miri::MiriMachine<'tcx>>,
    alloc_layout: TyAndLayout<'tcx>,
    alloc_size: Size,
    mplace: MPlaceTy<'tcx>,
    target: Size,
) -> InterpResult<'tcx, Vec<PlaceElem<'tcx>>> {
    // Unsized allocations (Box<str>, slices) need metadata to construct a
    // place. ptr_to_mplace only accepts sized layouts. Their byte/element
    // offset is sufficient to locate a reference within the captured array.
    if !alloc_layout.is_sized() {
        let stride = match alloc_layout.ty.kind() {
            TyKind::Str => 1,
            TyKind::Slice(element) => ecx.layout_of(*element)?.size.bytes(),
            _ => return interp_ok(Vec::new()),
        };
        return interp_ok(if stride > 0 && target.bytes() > 0 {
            vec![PlaceElem::Index(Local::from_usize(
                (target.bytes() / stride) as usize,
            ))]
        } else {
            Vec::new()
        });
    }
    let base = mplace
        .ptr()
        .wrapping_signed_offset(-(target.bytes() as i64), ecx);
    let mut place = ecx.ptr_to_mplace(base.into(), alloc_layout);
    let mut offset = 0u64;
    let mut parts = Vec::new();
    if alloc_layout.size.bytes() > 0 && alloc_layout.size.bytes() < alloc_size.bytes() {
        let stride = alloc_layout.size.bytes();
        let index = target.bytes() / stride;
        offset = index * stride;
        place = place.offset(Size::from_bytes(offset), alloc_layout, ecx)?;
        parts.push(PlaceElem::Index(Local::from_usize(index as usize)));
    }
    for _ in 0..64 {
        if offset == target.bytes() && place.layout.ty == mplace.layout.ty {
            return interp_ok(parts);
        }
        let mut layout = place.layout;
        match layout.ty.kind() {
            TyKind::Adt(def, _) if def.is_enum() => {
                let variant = ecx.read_discriminant(&place)?;
                place = ecx.project_downcast(&place, variant)?;
                layout = place.layout;
            }
            TyKind::Array(_, _) | TyKind::Slice(_) => {
                let FieldsShape::Array { stride, .. } = layout.layout.fields() else {
                    unreachable!()
                };
                let stride = stride.bytes();
                if stride == 0 {
                    return interp_ok(parts);
                }
                let index = (target.bytes() - offset) / stride;
                parts.push(PlaceElem::Index(Local::from_usize(index as usize)));
                place = ecx.project_index(&place, index)?;
                offset += index * stride;
                continue;
            }
            _ => {}
        }
        let mut selected = None;
        for index in 0..layout.fields.count() {
            let field = layout.field(ecx, index);
            let start = offset + layout.fields.offset(index).bytes();
            if start <= target.bytes() && target.bytes() < start + field.size.bytes() {
                selected = Some((index, start, field));
                break;
            }
        }
        let Some((index, start, field)) = selected else {
            return interp_ok(parts);
        };
        parts.push(PlaceElem::Field(FieldIdx::from_usize(index), field.ty));
        place = ecx.project_field(&place, FieldIdx::from_usize(index))?;
        offset = start;
    }
    interp_ok(parts)
}
