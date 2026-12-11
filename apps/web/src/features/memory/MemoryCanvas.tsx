import type { Snapshot } from '@rustor/contracts-web';
import {
  Background,
  BackgroundVariant,
  Handle,
  type NodeProps,
  Panel,
  Position,
  ReactFlow,
  type ReactFlowInstance,
} from '@xyflow/react';
import { Focus, Minus, Plus, Scan } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/Button';

import { runtimeValueDescription } from './runtime';
import { type MemoryNode, createScene } from './scene';

import styles from './MemoryCanvas.module.css';

function TechnicalNode({ data, selected }: NodeProps<MemoryNode>) {
  if (data.category === 'region')
    return (
      <div className={styles.region}>
        <h2>{data.title}</h2>
        <span>{data.subtitle}</span>
      </div>
    );
  if (data.category === 'scope')
    return (
      <div className={styles.scope}>
        <strong>{data.title}</strong>
        <small>{data.state}</small>
      </div>
    );
  if (data.category === 'runtime')
    return (
      <div className={`${styles.node} ${styles[data.tone]} ${selected ? styles.selected : ''}`}>
        <div className={styles.nodeHeader}>
          <strong>{data.title}</strong>
          <small>{data.state}</small>
        </div>
        <div className={styles.runtimeType}>{data.subtitle}</div>
        <div className={styles.runtimeFields}>
          {data.runtimeRows?.map((row) => (
            <div className={styles.runtimeRow} key={row.item.id}>
              {row.targets.map((id) => (
                <Handle
                  key={id}
                  id={`target:${id}`}
                  type="target"
                  position={Position.Left}
                  isConnectable={false}
                />
              ))}
              <button
                type="button"
                aria-pressed={row.targets.includes(data.selectedId ?? '')}
                onClick={(event) => {
                  event.stopPropagation();
                  data.onSelect?.(row.item.id);
                }}
              >
                <span style={{ paddingInlineStart: Math.min(row.item.parts.length, 4) * 8 }}>
                  {row.item.label}
                </span>
                <code className={row.item.moved ? styles.runtimeMoved : undefined}>
                  {row.item.moved ? 'Movido' : runtimeValueDescription(row.item.value)}
                </code>
              </button>
              {row.pointers.map((pointer) => (
                <Handle
                  key={pointer.id}
                  id={`source:${pointer.id}`}
                  type="source"
                  position={Position.Right}
                  isConnectable={false}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  return (
    <div
      className={`${styles.node} ${styles[data.tone]} ${selected ? styles.selected : ''} ${data.inactive ? styles.inactive : ''}`}
    >
      <Handle type="target" position={Position.Left} isConnectable={false} />
      <div className={styles.nodeHeader}>
        <div>
          <strong>{data.title}</strong>
          <span>{data.subtitle}</span>
        </div>
        <small>{data.owner ? `owner: ${data.owner}` : data.state}</small>
      </div>
      {data.category === 'binding' ? (
        <div className={styles.fields}>
          {data.fields?.map((field) => (
            <div key={field.name} title={field.description}>
              <span>{field.name}</span>
              <code>{field.value}</code>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className={styles.bytes}>
            {data.bytes?.slice(0, 6).map((byte, index) => (
              <div key={index} title={`Byte ${index}: 0x${byte.toString(16).padStart(2, '0')}`}>
                <span>[{index}]</span>
                <strong>{byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : '·'}</strong>
                <small>0x{byte.toString(16).padStart(2, '0')}</small>
              </div>
            ))}
            {data.bytes?.length === 0 ? <p>String vacío · 0 bytes</p> : null}
            {!data.bytes ? <p>Memoria liberada · no accesible</p> : null}
          </div>
          {data.bytes && data.bytes.length > 6 ? (
            <small className={styles.more}>
              + {data.bytes.length - 6} bytes · longitud total {data.bytes.length}
            </small>
          ) : null}
        </>
      )}
      <div className={styles.nodeFoot}>
        {data.inactive
          ? data.state === 'Movido'
            ? 'Acceso invalidado por move'
            : 'Ya no es accesible'
          : data.category === 'heap'
            ? 'Contenido UTF-8 · capacidad no registrada'
            : data.fields?.length === 3
              ? 'Descriptor · cap no registrada'
              : data.value}
      </div>
      <Handle type="source" position={Position.Right} isConnectable={false} />
    </div>
  );
}
const nodeTypes = { memory: TechnicalNode };
export default function MemoryCanvas({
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
  const [flow, setFlow] = useState<ReactFlowInstance<MemoryNode> | null>(null);
  // React Flow's controlled nodes must retain measured dimensions across renders.
  // This is presentation state only; snapshots and their values stay immutable.
  const [measurements, setMeasurements] = useState<
    Record<string, { width: number; height: number }>
  >({});
  const container = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    if (!flow || !container.current) return;
    const observer = new ResizeObserver(() => {
      const { width, height } = container.current!.getBoundingClientRect();
      // Keep the scene below the toolbar instead of vertically centering empty space.
      // Replay preserves the camera; only a container resize resets this overview.
      const scale = Math.max(0.25, Math.min(1, (width - 48) / 800, (height - 114) / 540));
      void flow.setViewport({ x: 24, y: 46, zoom: scale });
    });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, [flow]);
  const scene = useMemo(() => createScene(step), [step]);
  const nodes = useMemo(
    () =>
      scene.nodes.map((n) => ({
        ...n,
        data: { ...n.data, onSelect, selectedId },
        measured: measurements[n.id],
        selected: n.id === selectedId || !!selectedId?.startsWith(`${n.id}/`),
      })),
    [scene, selectedId, measurements, onSelect],
  );
  const reduced = () =>
    reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180;
  return (
    <div className={styles.canvas} ref={container}>
      <div className={styles.flow}>
        <ReactFlow<MemoryNode>
          nodes={nodes}
          edges={scene.edges}
          nodeTypes={nodeTypes}
          onInit={setFlow}
          onMoveEnd={(_, viewport) => setZoom(viewport.zoom)}
          onNodeClick={(_, node) => {
            if (
              node.data.category === 'binding' ||
              node.data.category === 'heap' ||
              node.data.category === 'runtime'
            )
              onSelect(node.id);
          }}
          onPaneClick={() => onSelect(null)}
          onNodesChange={(changes) => {
            const dimensions = changes.getByType('dimensions');
            if (dimensions.length)
              setMeasurements((previous) => {
                const next = { ...previous };
                let changed = false;
                for (const change of dimensions) {
                  const size = change.dimensions;
                  if (
                    size &&
                    (previous[change.id]?.width !== size.width ||
                      previous[change.id]?.height !== size.height)
                  ) {
                    next[change.id] = size;
                    changed = true;
                  }
                }
                return changed ? next : previous;
              });
            const updates = changes.getByType('select');
            const selected = updates.find((change) => change.selected);
            if (selected) onSelect(selected.id);
            else if (updates.length) onSelect(null);
          }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable
          deleteKeyCode={null}
          minZoom={0.25}
          maxZoom={1.75}
          proOptions={{ hideAttribution: false }}
          ariaLabelConfig={{
            'node.a11yDescription.default': 'Pulsa Enter para inspeccionar este elemento.',
            'controls.zoomIn.ariaLabel': 'Acercar',
            'controls.zoomOut.ariaLabel': 'Alejar',
          }}
        >
          <Background variant={BackgroundVariant.Dots} color="#2B3039" gap={20} size={1} />
          <Panel position="top-left">
            <span className={styles.hint}>Selecciona una variable o bloque para inspeccionar</span>
          </Panel>
          <Panel position="top-right">
            <div className={styles.tools}>
              <span className={styles.zoom}>{Math.round(zoom * 100)}%</span>
              <Button
                variant="icon"
                aria-label="Encuadrar selección"
                disabled={!selectedId}
                onClick={() => {
                  if (selectedId)
                    void flow?.fitView({
                      nodes: [{ id: selectedId }],
                      padding: '30%',
                      maxZoom: 1,
                      duration: reduced(),
                    });
                }}
              >
                <Focus aria-hidden="true" />
              </Button>
              <Button
                variant="icon"
                aria-label="Encuadrar escena"
                onClick={() => {
                  void flow?.fitView({ padding: '10%', maxZoom: 1, duration: reduced() });
                }}
              >
                <Scan aria-hidden="true" />
              </Button>
              <Button
                variant="icon"
                aria-label="Alejar"
                onClick={() => {
                  void flow?.zoomOut({ duration: reduced() });
                }}
              >
                <Minus aria-hidden="true" />
              </Button>
              <Button
                variant="icon"
                aria-label="Acercar"
                onClick={() => {
                  void flow?.zoomIn({ duration: reduced() });
                }}
              >
                <Plus aria-hidden="true" />
              </Button>
            </div>
          </Panel>
        </ReactFlow>
      </div>
      {step.bindings.length === 0 &&
      !step.runtime?.stack.frames.some((frame) => frame.locals.length) &&
      !step.runtime?.heap.locations.length ? (
        <div className={styles.empty}>
          {step.events.some((event) => event.kind === 'end')
            ? 'La ejecución terminó.'
            : 'Todo empieza en main().'}
          <br />
          <span>
            {step.events.some((event) => event.kind === 'end')
              ? 'No quedan valores activos. Puedes retroceder para inspeccionarlos.'
              : 'Avanza un paso para ver la primera variable en el stack.'}
          </span>
        </div>
      ) : null}
      <div className={styles.legend}>
        <span>
          <i /> Propiedad
        </span>
        <span>
          <i /> {step.runtime ? 'Puntero observado' : 'Préstamo'}
        </span>
        <span>Ubicaciones simbólicas</span>
      </div>
    </div>
  );
}
