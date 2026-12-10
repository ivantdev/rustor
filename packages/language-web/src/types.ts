import type { TypeName } from "@rustor/contracts-web";

export function isReference(type: TypeName): boolean {
  return type.startsWith("&");
}

export function referent(type: TypeName): TypeName | null {
  switch (type) {
    case "&i32":
    case "&mut i32":
      return "i32";
    case "&bool":
    case "&mut bool":
      return "bool";
    case "&String":
    case "&mut String":
      return "String";
    default:
      return null;
  }
}

export function referenceTo(type: TypeName, mutable: boolean): TypeName | null {
  if (isReference(type)) {
    return null;
  }
  return (mutable ? `&mut ${type}` : `&${type}`) as TypeName;
}
