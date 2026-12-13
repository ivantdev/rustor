import estructuras from '@/features/examples/programs/estructuras.rs?raw';
import hilos from '@/features/examples/programs/hilos.rs?raw';
import ordenamiento from '@/features/examples/programs/ordenamiento.rs?raw';
import prestamos from '@/features/examples/programs/prestamos.rs?raw';
import propiedad from '@/features/examples/programs/propiedad.rs?raw';
import recursion from '@/features/examples/programs/recursion.rs?raw';
import tipos from '@/features/examples/programs/tipos.rs?raw';

export const examples = [
  { id: 'propiedad', name: 'propiedad.rs', title: 'Move, clone y referencias', source: propiedad },
  { id: 'prestamos', name: 'prestamos.rs', title: 'Préstamos y ámbitos', source: prestamos },
  { id: 'tipos', name: 'tipos.rs', title: 'Tipos básicos, tuplas y slices', source: tipos },
  {
    id: 'estructuras',
    name: 'estructuras.rs',
    title: 'Struct, Vec, Option y Box',
    source: estructuras,
  },
  {
    id: 'ordenamiento',
    name: 'ordenamiento.rs',
    title: 'Ordenamiento por inserción',
    source: ordenamiento,
  },
  { id: 'recursion', name: 'recursion.rs', title: 'Recursión y llamadas', source: recursion },
  { id: 'hilos', name: 'hilos.rs', title: 'Move a otro hilo y join', source: hilos },
];
export const documentName = (id: string) =>
  examples.find((item) => item.id === id)?.name ?? 'main.rs';
