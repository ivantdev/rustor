import { Handle, Position } from '@xyflow/react';

export function MemoryPorts({ id, active }: { id: string; active: string[] }) {
  return (
    <>
      {(['left', 'right'] as const).flatMap((side) =>
        (['source', 'target'] as const).map((type) => (
          <Handle
            key={`${side}:${type}`}
            id={`${type}:${side}:${id}`}
            type={type}
            position={side === 'left' ? Position.Left : Position.Right}
            isConnectable={false}
            data-active-port={active.includes(`${type}:${side}:${id}`)}
          />
        )),
      )}
    </>
  );
}
