import type { Snapshot } from '@rustor/contracts-web';
import {
  BaseEdge,
  type EdgeProps,
  type NodeProps,
  Panel,
  ReactFlow,
  type ReactFlowInstance,
  ReactFlowProvider,
  useNodesInitialized,
  useUpdateNodeInternals,
} from '@xyflow/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Focus,
  Minus,
  Move,
  Plus,
  RotateCcw,
  Scan,
} from 'lucide-react';
import { type CSSProperties, memo, useEffect, useId, useRef, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { useCanvasWheel } from '@/features/memory/hooks/useCanvasWheel';
import {
  type RoutedEdge,
  type TableNode,
  useMemoryTables,
} from '@/features/memory/hooks/useMemoryTables';
import { useTrackingEyes } from '@/features/memory/hooks/useTrackingEyes';
import { boundedNumber, readPreference, writePreference } from '@/features/workspace/storage';

import { connectionPath } from './edgeRouting';
import { MemoryPorts as Ports } from './MemoryPorts';
import { ValueExplorer } from './ValueExplorer';

import surface from './CanvasSurface.module.css';
import styles from './MemoryCanvas.module.css';

function TrackingEyes() {
  return (
    <span className={styles.eyes} aria-hidden="true">
      <i data-eye-socket>
        <b />
      </i>
      <i data-eye-socket>
        <b />
      </i>
    </span>
  );
}

function MemoryTable({ id, data }: NodeProps<TableNode>) {
  const tableId = useId();
  const update = useUpdateNodeInternals();
  const [moving, setMoving] = useState(false);
  const columnCount = data.table === 'scopes' ? 3 : data.table === 'heap' ? 5 : 4;
  useEffect(() => {
    update(id);
  }, [id, data.rows, data.collapsed, data.expanded, data.selectedId, moving, update]);
  if (data.region)
    return (
      <section className={styles.heapRegion} aria-label="Región de memoria Heap">
        <h2>Memoria Heap</h2>
      </section>
    );
  return (
    <article className={styles.tableCard} data-table={data.table} data-collapsed={data.collapsed}>
      <header className={`${styles.cardHeader} table-drag-handle`}>
        <button
          type="button"
          className={styles.grip}
          aria-label={`Mover ${data.title}. Usa las flechas o abre los controles`}
          aria-expanded={moving}
          onClick={() => setMoving(!moving)}
          onKeyDown={(event) => {
            const delta: Record<string, [number, number]> = {
              ArrowLeft: [-24, 0],
              ArrowRight: [24, 0],
              ArrowUp: [0, -24],
              ArrowDown: [0, 24],
            };
            const amount = delta[event.key];
            if (amount) {
              event.preventDefault();
              event.stopPropagation();
              data.onMove(id, amount[0], amount[1]);
            }
          }}
        >
          <TrackingEyes />
        </button>
        <h2>{data.title}</h2>
        <span className={styles.count}>
          {data.allRows.filter((r) => !r.group && (data.table === 'scopes' || !r.parent)).length}
        </span>
        <button
          type="button"
          className={`nodrag ${styles.toggle}`}
          aria-label={`${data.collapsed ? 'Expandir' : 'Recoger'} ${data.table === 'heap' ? data.title : `tabla de ${data.table === 'scopes' ? 'ámbitos' : 'Stack'}`}`}
          aria-expanded={!data.collapsed}
          onClick={() => data.onToggle(id)}
        >
          {data.collapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
        </button>
        {data.collapsed
          ? data.ports.map((port) => (
              <span className={styles.collapsedPort} key={port}>
                <Ports id={port} active={data.activePorts} />
              </span>
            ))
          : null}
      </header>
      {moving ? (
        <div className={`nodrag ${styles.moveControls}`}>
          <span>Mover tabla</span>
          {[
            [ArrowLeft, -80, 0, 'izquierda'],
            [ArrowUp, 0, -80, 'arriba'],
            [ArrowDown, 0, 80, 'abajo'],
            [ArrowRight, 80, 0, 'derecha'],
          ].map(([Icon, x, y, label]) => {
            const MoveIcon = Icon as typeof ArrowLeft;
            return (
              <button
                type="button"
                key={String(label)}
                aria-label={`Mover ${data.title} a la ${label}`}
                onClick={() => data.onMove(id, Number(x), Number(y))}
              >
                <MoveIcon size={14} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      ) : null}
      {!data.collapsed ? (
        <table className={styles.table}>
          <caption className="visually-hidden">{data.title}</caption>
          <thead>
            <tr>
              <th scope="col">
                {data.table === 'scopes'
                  ? 'Variable'
                  : data.table === 'heap'
                    ? 'Asignación'
                    : 'Binding'}
              </th>
              {data.table === 'heap' ? (
                <>
                  <th scope="col">Dueño</th>
                  <th scope="col">Len/Cap</th>
                </>
              ) : (
                <th scope="col">Tipo</th>
              )}
              {data.table !== 'scopes' ? (
                <th scope="col">{data.table === 'heap' ? 'Vista previa' : 'Valor / estructura'}</th>
              ) : null}
              <th scope="col">Estado</th>
            </tr>
          </thead>
          {data.rows.map((row, rowIndex) => {
            const children = data.allRows.some((r) => r.parent === row.id);
            const expanded = data.expanded.has(row.id);
            const detailsId = `${tableId}-details-${rowIndex}`;
            const headerId = `${tableId}-row-${rowIndex}`;
            const details = data.table !== 'scopes' && (row.details?.length || children);
            return (
              <tbody
                key={row.id}
                className={styles.rowGroup}
                aria-labelledby={headerId}
                data-selected={row.entityId === data.selectedId}
                data-expanded={!!details && expanded}
              >
                <tr
                  data-inactive={row.inactive}
                  data-selected={row.entityId === data.selectedId}
                  className={row.group ? styles.groupRow : undefined}
                >
                  <th id={headerId} scope="row" className={styles.rowName}>
                    <Ports id={row.id} active={data.activePorts} />
                    <div style={{ paddingInlineStart: Math.min(row.depth ?? 0, 5) * 12 }}>
                      {details ? (
                        <button
                          type="button"
                          className={`nodrag ${styles.expand}`}
                          aria-label={`${expanded ? 'Ocultar' : 'Mostrar'} ${data.table === 'heap' ? 'elementos' : 'campos'} de ${row.label}`}
                          aria-expanded={expanded}
                          aria-controls={expanded ? detailsId : undefined}
                          onClick={() => data.onExpand(row.id)}
                        >
                          <ChevronDown
                            size={13}
                            className={expanded ? styles.rotated : undefined}
                          />
                        </button>
                      ) : null}
                      {row.group ? (
                        <button
                          type="button"
                          className={`nodrag ${styles.selectRow}`}
                          aria-expanded={!data.expanded.has(`fold:${row.id}`)}
                          onClick={() => data.onExpand(`fold:${row.id}`)}
                        >
                          <ChevronDown
                            size={13}
                            className={
                              data.expanded.has(`fold:${row.id}`) ? undefined : styles.rotated
                            }
                          />{' '}
                          {row.label}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={`nodrag ${styles.selectRow}`}
                          aria-pressed={row.entityId === data.selectedId}
                          onClick={() => data.onSelect(row.entityId)}
                        >
                          {row.label}
                        </button>
                      )}
                    </div>
                  </th>
                  {data.table === 'heap' ? (
                    <>
                      <td title={row.owner}>{row.owner || '—'}</td>
                      <td title="Longitud registrada / capacidad registrada">
                        {row.lengthCapacity || '— / —'}
                      </td>
                    </>
                  ) : (
                    <td title={row.type}>{row.type || '—'}</td>
                  )}
                  {data.table !== 'scopes' ? (
                    <td title={row.value}>
                      <code>{row.value || '—'}</code>
                    </td>
                  ) : null}
                  <td>
                    <span className={styles.state}>{row.state}</span>
                  </td>
                </tr>
                {expanded && row.details?.length && data.table !== 'scopes' ? (
                  <tr>
                    <td colSpan={columnCount} className={styles.detailCell}>
                      <section
                        id={detailsId}
                        aria-label={`Detalles de ${row.label}`}
                        className={styles.rowDetails}
                      >
                        {data.table === 'heap' ||
                        row.details.some((field) => field.children?.length) ? (
                          <ValueExplorer
                            nodeId={id}
                            ports={data.ports}
                            activePorts={data.activePorts}
                            key={row.id}
                            label={row.label}
                            fields={
                              data.table === 'heap'
                                ? row.details.filter(
                                    (field) => !['Dueño', 'len', 'cap'].includes(field.name),
                                  )
                                : row.details
                            }
                          />
                        ) : (
                          <dl className={styles.fields}>
                            {row.details.map((field) => (
                              <div key={field.name}>
                                <dt title={field.description}>{field.name}</dt>
                                <dd>{field.value}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                      </section>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            );
          })}
          {!data.rows.length ? (
            <tbody>
              <tr>
                <td colSpan={columnCount} className={styles.emptyTable}>
                  {data.table === 'heap'
                    ? 'Sin asignaciones en este paso'
                    : 'Sin valores en este paso'}
                </td>
              </tr>
            </tbody>
          ) : null}
        </table>
      ) : null}
    </article>
  );
}

function AdaptiveEdge(props: EdgeProps<RoutedEdge>) {
  const { sourceX, sourceY, targetX, targetY, data } = props;
  const path = connectionPath(
    { x: sourceX, y: sourceY },
    { x: targetX, y: targetY },
    data?.sourceSide ?? 'right',
    data?.targetSide ?? 'left',
    data?.obstacles ?? [],
    data?.lane ?? 0,
  );
  return (
    <BaseEdge
      id={props.id}
      path={path}
      markerEnd={props.markerEnd}
      style={{ ...props.style, vectorEffect: 'non-scaling-stroke' }}
    />
  );
}
const nodeTypes = { table: MemoryTable };
const edgeTypes = { routed: AdaptiveEdge };

function MemoryCanvasContent({
  step,
  selectedId,
  reduceMotion,
  onSelect,
}: {
  step: Snapshot;
  selectedId: string | null;
  reduceMotion: boolean;
  onSelect: (id: string | null) => void;
}) {
  const { nodes, edges, announcement, onNodesChange, announceMove, reset, clearTableSelection } =
    useMemoryTables(step, selectedId, onSelect);
  const [flow, setFlow] = useState<ReactFlowInstance<TableNode, RoutedEdge> | null>(null);
  const [zoom, setZoom] = useState(1);
  const nodesReady = useNodesInitialized();
  const initialFit = useRef(false);
  const [viewReady, setViewReady] = useState(false);
  const canvas = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  useCanvasWheel(viewport, flow);
  useTrackingEyes(canvas, reduceMotion);
  useEffect(() => {
    if (!flow || !nodesReady || initialFit.current) return;
    initialFit.current = true;
    // Fit once after every table has real dimensions, rather than fitting the
    // first ResizeObserver notification and leaving the other tables offscreen.
    const saved = readPreference(
      'camera',
      null,
      (value): value is { x: number; y: number; zoom: number } =>
        !!value &&
        typeof value === 'object' &&
        'x' in value &&
        'y' in value &&
        'zoom' in value &&
        boundedNumber(-1e6, 1e6)(value.x) &&
        boundedNumber(-1e6, 1e6)(value.y) &&
        boundedNumber(0.2, 1.75)(value.zoom),
    );
    void (saved ? flow.setViewport(saved) : flow.fitView({ padding: '6%', maxZoom: 1 })).then(() =>
      setViewReady(true),
    );
  }, [flow, nodesReady]);
  const duration = () =>
    reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180;
  return (
    <div
      ref={canvas}
      className={`${styles.canvas} ${surface.surface}`}
      data-canvas-ready={viewReady}
      style={{ '--canvas-zoom': zoom } as CSSProperties}
    >
      <div ref={viewport} className={styles.flow}>
        <ReactFlow<TableNode, RoutedEdge>
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onInit={(instance) => {
            setFlow(instance);
          }}
          onMove={(_, viewport) => setZoom(viewport.zoom)}
          onMoveEnd={(_, viewport) => {
            if (viewReady) writePreference('camera', viewport);
          }}
          onPaneClick={() => {
            onSelect(null);
            clearTableSelection();
          }}
          multiSelectionKeyCode="Shift"
          selectionKeyCode="Shift"
          onKeyDown={(event) => {
            if (event.key === 'Escape') clearTableSelection();
          }}
          onNodeDragStop={(_, node) => announceMove(node.id)}
          onNodesChange={onNodesChange}
          nodesConnectable={false}
          nodesDraggable
          zoomOnScroll={false}
          panOnScroll={false}
          zoomOnPinch
          zoomActivationKeyCode="Control"
          elementsSelectable
          deleteKeyCode={null}
          minZoom={0.2}
          maxZoom={1.75}
          ariaLabelConfig={{
            'node.a11yDescription.default':
              'Arrastra el encabezado o usa las flechas en Mover tabla. Mayús permite seleccionar varias tablas. Esc limpia la selección.',
          }}
        >
          <Panel position="top-left" className={styles.instructions}>
            <span
              className={styles.hint}
              title="Rueda: vertical · Mayús + rueda: horizontal · Ctrl o ⌘ + rueda: zoom"
            >
              <Move size={14} aria-hidden="true" />
              <span>
                Arrastra las tablas para moverlas o recógelas con{' '}
                <ChevronUp size={14} aria-hidden="true" />
                <span className="visually-hidden">el botón de recoger</span>
              </span>
            </span>
          </Panel>
          <Panel position="top-right">
            <div className={styles.tools}>
              <span className={styles.zoom}>{Math.round(zoom * 100)}%</span>
              <Button variant="icon" aria-label="Restablecer distribución" onClick={reset}>
                <RotateCcw />
              </Button>
              <Button
                variant="icon"
                aria-label="Encuadrar selección"
                disabled={!selectedId}
                onClick={() => {
                  const table = nodes.find((n) =>
                    n.data.allRows.some((r) => r.entityId === selectedId),
                  );
                  if (table)
                    void flow?.fitView({
                      nodes: [{ id: table.id }],
                      padding: '20%',
                      maxZoom: 1,
                      duration: duration(),
                    });
                }}
              >
                <Focus />
              </Button>
              <Button
                variant="icon"
                aria-label="Encuadrar escena"
                onClick={() => {
                  void flow?.fitView({ padding: '6%', maxZoom: 1, duration: duration() });
                }}
              >
                <Scan />
              </Button>
              <Button
                variant="icon"
                aria-label="Alejar"
                onClick={() => {
                  void flow?.zoomOut({ duration: duration() });
                }}
              >
                <Minus />
              </Button>
              <Button
                variant="icon"
                aria-label="Acercar"
                onClick={() => {
                  void flow?.zoomIn({ duration: duration() });
                }}
              >
                <Plus />
              </Button>
            </div>
          </Panel>
        </ReactFlow>
      </div>
      <div className="visually-hidden" aria-live="polite">
        {announcement}
      </div>
      <div className={styles.legend}>
        <span>
          <i /> Binding
        </span>
        <span>
          <i /> Propiedad
        </span>
        <span>
          <i /> Referencia
        </span>
        <span>Ubicaciones simbólicas</span>
      </div>
    </div>
  );
}

const MemoryCanvas = memo(function MemoryCanvas(props: Parameters<typeof MemoryCanvasContent>[0]) {
  return (
    <ReactFlowProvider>
      <MemoryCanvasContent {...props} />
    </ReactFlowProvider>
  );
});

export default MemoryCanvas;
