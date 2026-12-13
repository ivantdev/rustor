//! Stepping through a Rust program

use std::{
    cell::RefCell,
    cmp::Ordering,
    collections::{HashMap, HashSet},
};

use anyhow::{Context, Result, anyhow};
use either::Either;
use itertools::Itertools;
use miri::*;
use rustc_abi::{ExternAbi, Size};
use rustc_hir::def_id::DefId;
use rustc_middle::{
    mir::{
        self, Local, Location, Place, PlaceElem, RETURN_PLACE, VarDebugInfoContents, visit::Visitor,
    },
    ty::{Instance, TyCtxt, layout::TyAndLayout},
};
use rustc_session::CtfeBacktrace;
use rustc_span::Span;
use rustc_utils::{PlaceExt, source_map::range::CharRange};
use serde::Serialize;

use super::mvalue::{MMemorySegment, MPathSegment, MValue};

#[derive(Serialize, Debug)]
pub struct MLocal {
    pub id: String,
    pub name: String,
    #[serde(rename = "rustType")]
    pub rust_type: String,
    pub value: MValue,
    pub moved_paths: Vec<Vec<MPathSegment>>,
    #[serde(skip)]
    pub declaration: Span,
}

#[derive(Serialize, Debug)]
pub struct MFrame<L> {
    #[serde(rename = "threadId")]
    pub thread_id: u32,
    pub id: String,
    pub name: String,
    pub body_span: CharRange,
    pub location: L,
    pub locals: Vec<MLocal>,
}

#[derive(Serialize, Debug)]
pub struct MStack<L> {
    pub frames: Vec<MFrame<L>>,
}

#[derive(Serialize, Debug, Default)]
pub struct MHeap {
    pub locations: Vec<MValue>,
    pub ids: Vec<String>,
}

#[derive(Serialize, Debug)]
pub struct MStep<L> {
    pub stack: MStack<L>,
    pub heap: MHeap,
}

pub(crate) type MirLoc<'tcx> = (Instance<'tcx>, Either<Location, Span>);

#[derive(Default)]
pub(crate) struct MemoryMap<'tcx> {
    pub(crate) heap: MHeap,
    pub(crate) place_to_loc: HashMap<AllocId, (MMemorySegment, TyAndLayout<'tcx>)>,
    pub(crate) stack_slots: HashMap<AllocId, (usize, String, TyAndLayout<'tcx>)>,
    pub(crate) alloc_id_remapping: HashMap<AllocId, usize>,
}

pub struct MovedPlaces<'tcx>(Vec<HashSet<Place<'tcx>>>);

impl<'tcx> MovedPlaces<'tcx> {
    pub fn new() -> Self {
        MovedPlaces(vec![HashSet::new()])
    }

    pub fn places_at(&self, index: usize) -> impl Iterator<Item = Place<'tcx>> + '_ {
        self.0[index].iter().copied()
    }

    pub fn add_place(&mut self, frame: usize, place: Place<'tcx>) {
        self.0
            .get_mut(frame)
            .unwrap_or_else(|| panic!("Tried to insert place at missing frame: {frame}"))
            .insert(place);
    }

    pub fn push_frame(&mut self) {
        self.0.push(HashSet::new());
    }

    pub fn pop_frame(&mut self) {
        self.0.pop();
    }
}

pub struct VisEvaluator<'tcx> {
    local_generations: std::collections::HashMap<(u64, Local), u64>,
    frame_ids: Vec<u64>,
    active_thread: ThreadId,
    thread_states: HashMap<ThreadId, (Vec<u64>, MovedPlaces<'tcx>)>,
    next_frame_id: u64,
    pub deadline: std::time::Instant,
    pub instructions: u64,
    pub(super) ecx: InterpCx<'tcx, MiriMachine<'tcx>>,
    pub(super) memory_map: RefCell<MemoryMap<'tcx>>,
    pub(super) moved_places: RefCell<MovedPlaces<'tcx>>,
}

enum BodySpanType {
    Header,
    Whole,
}

/// Returns the span of a body, either just the header or the entire item
fn body_span(tcx: TyCtxt, def_id: DefId, body_span_type: BodySpanType) -> Span {
    let fn_node = tcx.hir_body_owner(tcx.hir_body_owned_by(def_id.expect_local()).id());
    match body_span_type {
        BodySpanType::Header => tcx.hir_span(fn_node),
        BodySpanType::Whole => tcx.hir_span_with_body(fn_node),
    }
}

type FrameLocals<'tcx> = Vec<(Local, String, OpTy<'tcx>)>;
type MiriFrame<'tcx> = miri::Frame<'tcx, miri::Provenance, miri::FrameExtra<'tcx>>;

#[derive(Copy, Clone)]
struct LocalFrame<'a, 'tcx> {
    current: bool,
    local_index: usize,
    global_index: usize,
    frame: &'a MiriFrame<'tcx>,
}

impl<'tcx> VisEvaluator<'tcx> {
    /// Match process termination by flushing std's line buffer after main.
    pub fn finish_output(&mut self) -> InterpResult<'tcx> {
        let tcx = *self.ecx.tcx;
        if let Some(instance) = miri::try_resolve_path(
            tcx,
            &["std", "io", "stdio", "cleanup"],
            rustc_hir::def::Namespace::ValueNS,
        ) {
            let layout = self.ecx.layout_of(tcx.types.unit)?;
            let result = self.ecx.allocate(layout, MiriMemoryKind::Machine.into())?;
            self.ecx.call_thread_root_function(
                instance,
                ExternAbi::Rust,
                &[],
                Some(&result),
                rustc_span::DUMMY_SP,
            )?;
            while self.ecx.step()? {
                self.instructions += 1;
                if self.instructions > 2_000_000 || std::time::Instant::now() >= self.deadline {
                    throw_unsup_format!("RUSTOR_LIMIT: output cleanup");
                }
            }
        }
        interp_ok(())
    }

    pub fn new(tcx: TyCtxt<'tcx>) -> Result<Self> {
        let (main_id, entry_fn_type) = tcx
            .entry_fn(())
            .context("no main or start function found")?;
        let mut ecx = miri::create_ecx(
            tcx,
            main_id,
            MiriEntryFnType::Rustc(entry_fn_type),
            &MiriConfig {
                mute_stdout_stderr: false,
                // have to make sure miri doesn't complain about us poking around memory
                validation: miri::ValidationMode::No,
                borrow_tracker: None,
                ..Default::default()
            },
            None,
        )
        .report_err()
        .map_err(|e| anyhow!("{}", e.into_kind()))?;

        // `create_ecx` no longer pushes the entry stack frame; the on-stack-empty
        // callback it registers via `late_init` only fires from miri's own
        // scheduler loop, which we don't use. Push the user's `main` directly so
        // the first `step()` has work to do.
        Self::push_entry_frame(&mut ecx, main_id)
            .report_err()
            .map_err(|e| anyhow!("{}", e.into_kind()))?;

        // Ensures we get nice backtraces from miri evaluation errors
        *tcx.sess.ctfe_backtrace.borrow_mut() = CtfeBacktrace::Capture;

        Ok(VisEvaluator {
            local_generations: Default::default(),
            ecx,
            memory_map: RefCell::default(),
            moved_places: RefCell::new(MovedPlaces::new()),
            frame_ids: vec![1],
            active_thread: ThreadId::MAIN_THREAD,
            thread_states: HashMap::new(),
            next_frame_id: 2,
            deadline: std::time::Instant::now() + std::time::Duration::from_secs(2),
            instructions: 0,
        })
    }

    fn push_entry_frame(
        ecx: &mut InterpCx<'tcx, MiriMachine<'tcx>>,
        main_id: DefId,
    ) -> InterpResult<'tcx, ()> {
        let tcx = *ecx.tcx;
        let main_instance = Instance::mono(tcx, main_id);

        let main_sig = tcx.fn_sig(main_id).no_bound_vars().unwrap();
        let ret_ty = main_sig.output().no_bound_vars().unwrap();
        let ret_layout = ecx.layout_of(ret_ty)?;
        let ret_place = ecx.allocate(ret_layout, MiriMemoryKind::Machine.into())?;

        ecx.call_thread_root_function(
            main_instance,
            ExternAbi::Rust,
            &[],
            Some(&ret_place),
            rustc_span::DUMMY_SP,
        )
    }

    pub(super) fn remap_alloc_id(&self, alloc_id: AllocId) -> usize {
        let mut memory_map = self.memory_map.borrow_mut();
        let n = memory_map.alloc_id_remapping.len();
        *memory_map.alloc_id_remapping.entry(alloc_id).or_insert(n)
    }

    pub(super) fn fn_name(&self, def_id: DefId) -> String {
        self.ecx.tcx.def_path_str(def_id)
    }

    fn local_id(&self, frame_index: usize, local: Local) -> String {
        let frame = self.frame_ids[frame_index];
        format!(
            "local:{}:{}",
            local.as_usize(),
            self.local_generations
                .get(&(frame, local))
                .copied()
                .unwrap_or(0)
        )
    }

    pub(super) fn place_elem_to_path_segment(&self, elem: PlaceElem<'tcx>) -> MPathSegment {
        match elem {
            PlaceElem::Field(f, _) => MPathSegment::Field(f.as_usize()),
            PlaceElem::Index(i) => MPathSegment::Index(i.as_usize()),
            PlaceElem::Subslice { from, to, .. } => {
                MPathSegment::Subslice(from as usize, to as usize)
            }
            _ => todo!(),
        }
    }

    fn build_frame(
        &self,
        LocalFrame {
            frame,
            local_index,
            global_index,
            current,
        }: LocalFrame<'_, 'tcx>,
        loc_override: MirLoc<'tcx>,
        locals: FrameLocals<'tcx>,
    ) -> InterpResult<'tcx, MFrame<MirLoc<'tcx>>> {
        log::trace!("Building frame {local_index}");

        let def_id = frame.instance().def_id();
        let name = self.fn_name(def_id);

        let tcx = *self.ecx.tcx;
        let body_span = CharRange::from_span(
            body_span(tcx, frame.instance().def_id(), BodySpanType::Whole),
            tcx.sess.source_map(),
        )
        .unwrap();

        let current_loc = if current {
            loc_override
        } else {
            (frame.instance(), frame.current_loc())
        };

        let moved_places = self.moved_places.borrow();
        let moved_place_map = moved_places
            .places_at(global_index)
            .map(|place| (place.local, place))
            .into_group_map();

        let locals = locals
            .into_iter()
            .map(|(local, name, op_ty)| {
                log::trace!("Reading local {name:?}");
                let value = self.read(&op_ty)?;
                let moved_paths = match moved_place_map.get(&local) {
                    Some(moves) => moves
                        .iter()
                        .map(|place| {
                            place
                                .projection
                                .iter()
                                .map(|elem| self.place_elem_to_path_segment(elem))
                                .collect::<Vec<_>>()
                        })
                        .collect::<Vec<_>>(),
                    None => Vec::new(),
                };
                interp_ok(MLocal {
                    id: self.local_id(global_index, local),
                    name,
                    rust_type: op_ty.layout.ty.to_string(),
                    value,
                    moved_paths,
                    declaration: frame.body().var_debug_info.iter().find(|info| {
                        matches!(info.value, VarDebugInfoContents::Place(place) if place.as_local() == Some(local))
                    }).map(|info| info.source_info.span).unwrap_or(rustc_span::DUMMY_SP),
                })
            })
            .collect::<InterpResult<'_, Vec<_>>>()?;

        interp_ok(MFrame {
            thread_id: self.ecx.active_thread().to_u32(),
            id: format!("frame:{}", self.frame_ids[global_index]),
            name,
            body_span,
            locals,
            location: current_loc,
        })
    }

    fn test_local(
        &self,
        frame: &MiriFrame<'tcx>,
        frame_index: usize,
        local: Local,
        state: &LocalState<'tcx, miri::Provenance>,
    ) -> InterpResult<'tcx, Option<(String, OpTy<'tcx>)>> {
        let decl = &frame.body().local_decls[local];
        let name = if local == RETURN_PLACE {
            // Don't include unit return types in locals
            if decl.ty.is_unit() {
                log::trace!("Ignoring local {local:?} because it's a unit type");
                return interp_ok(None);
            }

            "(return)".into()
        } else {
            // TODO: this excludes compiler-generated temporaries which we sometimes need to
            // visualize in the case of f(&Some(x)). Need to figure out a good strategy for
            // deciding when a temp should be included.
            let opt_debug_info = frame
                .body()
                .var_debug_info
                .iter()
                .find(|info| match info.value {
                    VarDebugInfoContents::Place(p) if let Some(l) = p.as_local() => l == local,
                    _ => false,
                });

            match opt_debug_info {
                Some(debug_info) if debug_info.source_info.span.from_expansion() => {
                    log::trace!("Ignoring local {local:?} because it's from a macro expansion");
                    return interp_ok(None);
                }
                None => {
                    log::trace!(
                        "Ignoring local {local:?} because it's not a source-level variable"
                    );
                    return interp_ok(None);
                }
                _ => Place::from_local(local, *self.ecx.tcx)
                    .to_string(*self.ecx.tcx, frame.body())
                    .unwrap_or_else(|| String::from("(tmp)")),
            }
        };

        // Ignore dead locals
        let Some(op) = state.as_mplace_or_imm() else {
            log::trace!("Ignoring local {local:?} because it's not live");
            return interp_ok(None);
        };

        let layout = self.ecx.layout_of_local(frame, local, None)?;

        match op {
            // Ignore uninitialized locals
            Either::Right(Immediate::Uninit) if !layout.is_zst() => {
                // Special case: a unit struct is considered uninitialized, but we would still like to
                // visualize it at the toplevel, so we handle that here. Might need to make this a configurable thing?
                log::trace!(
                    "Ignoring local {local:?} because it's uninitialized and not zero-sized"
                );
                return interp_ok(None);
            }

            // If a local is Indirect, meaning there exists a pointer to it,
            // then save its allocation in `MemoryMap::stack_slots`
            Either::Left((ptr, _)) => {
                let mut memory_map = self.memory_map.borrow_mut();
                let (alloc_id, _, _) = self
                    .ecx
                    .ptr_get_alloc_id(ptr, layout.size.bytes() as i64)
                    .unwrap();

                // Keep partially moved aggregates: each unreadable payload is
                // represented as Unallocated by the reader, not hidden wholesale.
                memory_map.stack_slots.insert(
                    alloc_id,
                    (
                        frame_index,
                        self.local_id(
                            self.local_frames().nth(frame_index).unwrap().global_index,
                            local,
                        ),
                        layout,
                    ),
                );
            }
            _ => {}
        };

        let op_ty = self.ecx.local_at_frame_to_op(frame, local, Some(layout))?;
        interp_ok(Some((name, op_ty)))
    }

    fn find_locals(&self) -> InterpResult<'tcx, Vec<FrameLocals<'tcx>>> {
        self.local_frames()
            .map(
                |LocalFrame {
                     local_index, frame, ..
                 }| {
                    frame
                        .locals
                        .iter_enumerated()
                        .filter_map(|(local, state)| {
                            let local_data_res = self
                                .test_local(frame, local_index, local, state)
                                .report_err()
                                .transpose()?;
                            Some(local_data_res.map(|(name, op)| (local, name, op)).into())
                        })
                        .collect::<InterpResult<'tcx, Vec<_>>>()
                },
            )
            .collect()
    }

    fn build_stack(&self, current_loc: MirLoc<'tcx>) -> InterpResult<'tcx, MStack<MirLoc<'tcx>>> {
        let locals = self.find_locals()?;
        let frames = self
            .local_frames()
            .zip(locals)
            .map(|(frame, locals)| self.build_frame(frame, current_loc, locals))
            .collect::<InterpResult<'_, _>>()?;
        interp_ok(MStack { frames })
    }

    fn build_heap(&self) -> MHeap {
        let mut map = self.memory_map.borrow_mut();
        let heap = std::mem::take(&mut map.heap);
        map.place_to_loc.clear();
        map.stack_slots.clear();
        heap
    }

    fn build_step(
        &self,
        current_loc: MirLoc<'tcx>,
    ) -> InterpResult<'tcx, Option<MStep<MirLoc<'tcx>>>> {
        // Observer reads must not enter the program's race history. Keep the
        // detector enabled for every interpreted instruction and synchronization.
        self.ecx
            .rustor_observe(|| self.build_step_observed(current_loc))
    }

    fn build_step_observed(
        &self,
        current_loc: MirLoc<'tcx>,
    ) -> InterpResult<'tcx, Option<MStep<MirLoc<'tcx>>>> {
        log::trace!("Building step for {current_loc:?}");

        log::trace!("Building stack");
        let stack = self.build_stack(current_loc)?;
        if stack.frames.is_empty() {
            return interp_ok(None);
        }

        log::trace!("Building heap");
        let heap = self.build_heap();

        log::trace!("Step built!");
        interp_ok(Some(MStep { stack, heap }))
    }

    /// Get the stack frames for functions defined in the local crate
    pub fn current_source_location(&self) -> Option<(DefId, Span)> {
        let frame = self.local_frames().last()?.frame;
        let span = match frame.current_loc() {
            Either::Left(location) => frame.body().source_info(location).span,
            Either::Right(span) => span,
        };
        Some((frame.instance().def_id(), span))
    }

    fn local_frames(&self) -> impl Iterator<Item = LocalFrame<'_, 'tcx>> {
        let stack = Machine::stack(&self.ecx);
        let n = stack.len();
        stack
            .iter()
            .enumerate()
            .filter(|(_, frame)| frame.instance().def_id().is_local())
            .enumerate()
            .map(move |(local_index, (global_index, frame))| LocalFrame {
                current: global_index == n - 1,
                local_index,
                global_index,
                frame,
            })
    }

    fn collect_moves(&self) -> InterpResult<'tcx, Vec<Place<'tcx>>> {
        let stack = Machine::stack(&self.ecx);
        let Some(frame) = stack.last() else {
            return interp_ok(Vec::new());
        };
        let Either::Left(loc) = frame.current_loc() else {
            return interp_ok(Vec::new());
        };

        struct CollectMoves<'tcx> {
            places: Vec<Place<'tcx>>,
        }

        impl<'tcx> Visitor<'tcx> for CollectMoves<'tcx> {
            fn visit_operand(&mut self, operand: &mir::Operand<'tcx>, _location: Location) {
                if let mir::Operand::Move(place) = operand {
                    self.places.push(*place);
                }
            }
        }

        let mut collector = CollectMoves { places: Vec::new() };
        collector.visit_location(frame.body(), loc);

        interp_ok(collector.places)
    }

    fn handle_moves(&mut self, n_frames: usize, moves: Vec<Place<'tcx>>) -> InterpResult<'tcx, ()> {
        let n_after = Machine::stack(&self.ecx).len();
        let mut tracked = self.moved_places.borrow_mut();
        for place in moves {
            // Dereference moves belong to the pointed-to place, not the reference
            // binding. The observed payload carries its initialized state.
            if !place
                .projection
                .iter()
                .any(|p| matches!(p, PlaceElem::Deref))
            {
                tracked.add_place(n_frames - 1, place);
            }
        }
        tracked.0.resize_with(n_after, HashSet::new);
        interp_ok(())
    }

    /// Take a single (local) step, internally stepping until we reach a serialization point
    pub fn step(&mut self) -> InterpResult<'tcx, (Option<MStep<MirLoc<'tcx>>>, bool)> {
        let get_current_local_loc = |local_frames: &[LocalFrame<'_, 'tcx>]| {
            let LocalFrame { frame, .. } = local_frames.last()?;
            let loc = frame.current_loc();
            Some((frame.instance(), loc))
        };

        loop {
            self.instructions += 1;
            if self.instructions > 2_000_000
                || self.instructions % 1024 == 0 && std::time::Instant::now() >= self.deadline
            {
                throw_unsup_format!("RUSTOR_LIMIT: instructions/time");
            }
            if Machine::stack(&self.ecx).len() > 128 {
                throw_unsup_format!("RUSTOR_LIMIT: recursion");
            }
            self.ecx.rustor_schedule()?;
            let thread = self.ecx.active_thread();
            if thread != self.active_thread {
                let (ids, moves) = self
                    .thread_states
                    .remove(&thread)
                    .unwrap_or_else(|| (Vec::new(), MovedPlaces::new()));
                let previous_ids = std::mem::replace(&mut self.frame_ids, ids);
                let previous_moves = self.moved_places.replace(moves);
                self.thread_states
                    .insert(self.active_thread, (previous_ids, previous_moves));
                self.active_thread = thread;
            }
            let depth = Machine::stack(&self.ecx).len();
            self.frame_ids.truncate(depth);
            while self.frame_ids.len() < depth {
                self.frame_ids.push(self.next_frame_id);
                self.next_frame_id += 1;
            }
            self.moved_places
                .borrow_mut()
                .0
                .resize_with(depth, HashSet::new);
            let local_frames = self.local_frames().collect::<Vec<_>>();
            let n_local_frames = local_frames.len();

            let current_loc_opt = get_current_local_loc(&local_frames);

            let caller_frame_loc = local_frames
                .get(local_frames.len().wrapping_sub(2))
                .map(|LocalFrame { frame, .. }| frame.current_loc());

            let moves = self.collect_moves()?;
            let mut assigned = None;
            if let Some(frame) = Machine::stack(&self.ecx)
                .last()
                .filter(|frame| frame.instance().def_id().is_local())
            {
                if let Either::Left(location) = frame.current_loc() {
                    if let Some(statement) = frame.body().basic_blocks[location.block]
                        .statements
                        .get(location.statement_index)
                    {
                        if let mir::StatementKind::Assign(data) = &statement.kind {
                            assigned = Some(data.0);
                        }
                        if let mir::StatementKind::StorageLive(local) = statement.kind {
                            let id = *self.frame_ids.last().unwrap();
                            *self.local_generations.entry((id, local)).or_default() += 1;
                            if let Some(moves) = self.moved_places.borrow_mut().0.last_mut() {
                                moves.retain(|p| p.local != local);
                            }
                        }
                    }
                }
            }
            let n_all_frames: usize = Machine::stack(&self.ecx).len();
            let more_work: bool = self.ecx.step()?;
            self.handle_moves(n_all_frames, moves)?;
            let n_after = Machine::stack(&self.ecx).len();
            if n_after == n_all_frames {
                if let Some(place) = assigned {
                    if let Some(moves) = self.moved_places.borrow_mut().0.last_mut() {
                        moves.retain(|p| {
                            p.local != place.local
                                || place.projection.len() > p.projection.len()
                                || !place
                                    .projection
                                    .iter()
                                    .zip(p.projection.iter())
                                    .all(|(a, b)| a == b)
                        });
                    }
                }
            }
            if !more_work && self.active_thread != ThreadId::MAIN_THREAD {
                self.ecx.rustor_complete_thread()?;
                continue;
            }
            self.frame_ids.truncate(n_after);
            while self.frame_ids.len() < n_after {
                self.frame_ids.push(self.next_frame_id);
                self.next_frame_id += 1;
            }

            // A source step observes a completed library operation. Serializing
            // every internal std instruction both exposes transient states and
            // repeatedly walks the same user heap during formatting/I/O.
            if more_work
                && Machine::stack(&self.ecx)
                    .last()
                    .is_some_and(|frame| !frame.instance().def_id().is_local())
            {
                continue;
            }

            let local_frames_after = self.local_frames().collect::<Vec<_>>();
            let current_loc_opt = match local_frames_after.len().cmp(&n_local_frames) {
                Ordering::Greater => {
                    let LocalFrame { frame, .. } = local_frames_after.last().unwrap();
                    let span = body_span(
                        *self.ecx.tcx,
                        frame.instance().def_id(),
                        BodySpanType::Header,
                    );

                    Some((frame.instance(), Either::Right(span)))
                }
                Ordering::Less => {
                    if let Some(caller_frame_loc) = caller_frame_loc {
                        let LocalFrame { frame, .. } = local_frames_after.last().unwrap();
                        Some((frame.instance(), caller_frame_loc))
                    } else {
                        current_loc_opt
                    }
                }
                Ordering::Equal => current_loc_opt,
            };

            if let Some(current_loc) = current_loc_opt
                && let Some(step) = self.build_step(current_loc)?
            {
                return interp_ok((Some(step), more_work));
            }

            if !more_work {
                return interp_ok((None, more_work));
            }
        }
    }
}
