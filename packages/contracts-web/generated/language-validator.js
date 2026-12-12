// Generado por pnpm contracts:generate.
const integerFormats = {
  uint32: { validate: (value) => Number.isInteger(value) && value >= 0 && value <= 0xffff_ffff },
  int32: { validate: (value) => Number.isInteger(value) && value >= -0x8000_0000 && value <= 0x7fff_ffff },
};
"use strict";
export const validateLanguageShape = validate20;
const schema31 = {"$defs":{"AssignTarget":{"oneOf":[{"additionalProperties":false,"properties":{"bindingId":{"anyOf":[{"$ref":"#/$defs/BindingId"},{"type":"null"}]},"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"binding","type":"string"},"name":{"type":"string"},"span":{"$ref":"#/$defs/Span"}},"required":["bindingId","id","kind","name","span"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"dereference","type":"string"},"reference":{"$ref":"#/$defs/Identifier"},"span":{"$ref":"#/$defs/Span"}},"required":["id","kind","reference","span"],"type":"object"}]},"BinaryOperator":{"enum":["+","-","*"],"type":"string"},"BindingDeclaration":{"additionalProperties":false,"properties":{"declarationId":{"$ref":"#/$defs/NodeId"},"id":{"$ref":"#/$defs/BindingId"},"mutable":{"type":"boolean"},"name":{"type":"string"},"scopeId":{"$ref":"#/$defs/ScopeId"},"span":{"$ref":"#/$defs/Span"},"type":{"anyOf":[{"$ref":"#/$defs/TypeName"},{"type":"null"}]}},"required":["declarationId","id","mutable","name","scopeId","span","type"],"type":"object"},"BindingId":{"description":"Identidad opaca de un binding, asignada en orden de declaración.","pattern":"^binding:(0|[1-9][0-9]*)$","type":"string"},"Block":{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"scopeId":{"$ref":"#/$defs/ScopeId"},"span":{"$ref":"#/$defs/Span"},"statements":{"items":{"$ref":"#/$defs/Statement"},"type":"array"}},"required":["id","scopeId","span","statements"],"type":"object"},"Diagnostic":{"additionalProperties":false,"properties":{"code":{"type":["string","null"]},"explanation":{"type":["string","null"]},"message":{"type":"string"},"origin":{"$ref":"#/$defs/DiagnosticOrigin"},"related":{"items":{"$ref":"#/$defs/RelatedInformation"},"type":"array"},"severity":{"$ref":"#/$defs/Severity"},"span":{"anyOf":[{"$ref":"#/$defs/Span"},{"type":"null"}]}},"required":["code","explanation","message","origin","related","severity","span"],"type":"object"},"DiagnosticOrigin":{"enum":["antlr","syn","subset","rustc","model"],"type":"string"},"Expression":{"oneOf":[{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"integer","type":"string"},"span":{"$ref":"#/$defs/Span"},"value":{"format":"int32","minimum":0,"type":"integer"}},"required":["id","kind","span","value"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"boolean","type":"string"},"span":{"$ref":"#/$defs/Span"},"value":{"type":"boolean"}},"required":["id","kind","span","value"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"string_literal","type":"string"},"span":{"$ref":"#/$defs/Span"},"value":{"type":"string"}},"required":["id","kind","span","value"],"type":"object"},{"additionalProperties":false,"properties":{"bindingId":{"anyOf":[{"$ref":"#/$defs/BindingId"},{"type":"null"}]},"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"identifier","type":"string"},"name":{"type":"string"},"span":{"$ref":"#/$defs/Span"}},"required":["bindingId","id","kind","name","span"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"binary","type":"string"},"left":{"$ref":"#/$defs/Expression"},"operator":{"$ref":"#/$defs/BinaryOperator"},"right":{"$ref":"#/$defs/Expression"},"span":{"$ref":"#/$defs/Span"}},"required":["id","kind","left","operator","right","span"],"type":"object"},{"additionalProperties":false,"properties":{"argument":{"$ref":"#/$defs/StringLiteral"},"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"string_from","type":"string"},"span":{"$ref":"#/$defs/Span"}},"required":["argument","id","kind","span"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"clone","type":"string"},"receiver":{"$ref":"#/$defs/Identifier"},"span":{"$ref":"#/$defs/Span"}},"required":["id","kind","receiver","span"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"borrow","type":"string"},"mutable":{"type":"boolean"},"span":{"$ref":"#/$defs/Span"},"target":{"$ref":"#/$defs/Identifier"}},"required":["id","kind","mutable","span","target"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"dereference","type":"string"},"reference":{"$ref":"#/$defs/Identifier"},"span":{"$ref":"#/$defs/Span"}},"required":["id","kind","reference","span"],"type":"object"},{"additionalProperties":false,"properties":{"argument":{"$ref":"#/$defs/StringLiteral"},"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"push_str","type":"string"},"receiver":{"$ref":"#/$defs/Identifier"},"span":{"$ref":"#/$defs/Span"}},"required":["argument","id","kind","receiver","span"],"type":"object"}]},"Identifier":{"additionalProperties":false,"properties":{"bindingId":{"anyOf":[{"$ref":"#/$defs/BindingId"},{"type":"null"}]},"id":{"$ref":"#/$defs/NodeId"},"name":{"type":"string"},"span":{"$ref":"#/$defs/Span"}},"required":["bindingId","id","name","span"],"type":"object"},"LimitKind":{"enum":["source_bytes","nesting_depth","ast_nodes"],"type":"string"},"MainFunction":{"additionalProperties":false,"properties":{"body":{"$ref":"#/$defs/Block"},"id":{"$ref":"#/$defs/NodeId"},"nameSpan":{"$ref":"#/$defs/Span"},"span":{"$ref":"#/$defs/Span"}},"required":["body","id","nameSpan","span"],"type":"object"},"NodeId":{"description":"Identidad opaca de un nodo del AST, asignada en preorden.","pattern":"^node:(0|[1-9][0-9]*)$","type":"string"},"PrintPiece":{"oneOf":[{"additionalProperties":false,"properties":{"kind":{"const":"text","type":"string"},"value":{"type":"string"}},"required":["kind","value"],"type":"object"},{"additionalProperties":false,"properties":{"kind":{"const":"argument","type":"string"}},"required":["kind"],"type":"object"}]},"Program":{"additionalProperties":false,"properties":{"bindings":{"items":{"$ref":"#/$defs/BindingDeclaration"},"type":"array"},"id":{"$ref":"#/$defs/NodeId"},"main":{"$ref":"#/$defs/MainFunction"},"scopes":{"items":{"$ref":"#/$defs/ScopeDeclaration"},"type":"array"},"span":{"$ref":"#/$defs/Span"}},"required":["bindings","id","main","scopes","span"],"type":"object"},"RelatedInformation":{"additionalProperties":false,"properties":{"message":{"type":"string"},"span":{"anyOf":[{"$ref":"#/$defs/Span"},{"type":"null"}]}},"required":["message","span"],"type":"object"},"ScopeDeclaration":{"additionalProperties":false,"properties":{"blockId":{"$ref":"#/$defs/NodeId"},"id":{"$ref":"#/$defs/ScopeId"},"parentId":{"anyOf":[{"$ref":"#/$defs/ScopeId"},{"type":"null"}]},"span":{"$ref":"#/$defs/Span"}},"required":["blockId","id","parentId","span"],"type":"object"},"ScopeId":{"description":"Identidad opaca de un ámbito léxico, asignada en preorden de bloques.","pattern":"^scope:(0|[1-9][0-9]*)$","type":"string"},"Severity":{"enum":["error","warning","note"],"type":"string"},"Span":{"additionalProperties":false,"description":"Intervalo semiabierto `[start, end)` en unidades de código UTF-16 sobre la fuente original.","properties":{"end":{"format":"uint32","minimum":0,"type":"integer"},"start":{"format":"uint32","minimum":0,"type":"integer"}},"required":["end","start"],"type":"object"},"Statement":{"oneOf":[{"additionalProperties":false,"properties":{"bindingId":{"$ref":"#/$defs/BindingId"},"id":{"$ref":"#/$defs/NodeId"},"initializer":{"$ref":"#/$defs/Expression"},"kind":{"const":"let","type":"string"},"mutable":{"type":"boolean"},"name":{"type":"string"},"nameSpan":{"$ref":"#/$defs/Span"},"span":{"$ref":"#/$defs/Span"},"typeAnnotation":{"anyOf":[{"$ref":"#/$defs/TypeAnnotation"},{"type":"null"}]}},"required":["bindingId","id","initializer","kind","mutable","name","nameSpan","span","typeAnnotation"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"assign","type":"string"},"span":{"$ref":"#/$defs/Span"},"target":{"$ref":"#/$defs/AssignTarget"},"value":{"$ref":"#/$defs/Expression"}},"required":["id","kind","span","target","value"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"block","type":"string"},"scopeId":{"$ref":"#/$defs/ScopeId"},"span":{"$ref":"#/$defs/Span"},"statements":{"items":{"$ref":"#/$defs/Statement"},"type":"array"}},"required":["id","kind","scopeId","span","statements"],"type":"object"},{"additionalProperties":false,"properties":{"argument":{"anyOf":[{"$ref":"#/$defs/Expression"},{"type":"null"}]},"format":{"$ref":"#/$defs/StringLiteral"},"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"print","type":"string"},"pieces":{"items":{"$ref":"#/$defs/PrintPiece"},"type":"array"},"span":{"$ref":"#/$defs/Span"}},"required":["argument","format","id","kind","pieces","span"],"type":"object"},{"additionalProperties":false,"properties":{"expression":{"$ref":"#/$defs/Expression"},"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"expression","type":"string"},"span":{"$ref":"#/$defs/Span"}},"required":["expression","id","kind","span"],"type":"object"}]},"StringLiteral":{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"span":{"$ref":"#/$defs/Span"},"value":{"type":"string"}},"required":["id","span","value"],"type":"object"},"TypeAnnotation":{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"span":{"$ref":"#/$defs/Span"},"type":{"$ref":"#/$defs/TypeName"}},"required":["id","span","type"],"type":"object"},"TypeName":{"enum":["i32","bool","String","&i32","&bool","&String","&mut i32","&mut bool","&mut String"],"type":"string"}},"$id":"https://rustor.local/contracts/0.2/language.schema.json","$schema":"https://json-schema.org/draft/2020-12/schema","description":"Salida completa de un adaptador: análisis del programa o agotamiento de un presupuesto.","oneOf":[{"additionalProperties":false,"description":"Resultado de `parseSource`: AST normalizado o `null` si hay errores de sintaxis o de soporte.","properties":{"ast":{"anyOf":[{"$ref":"#/$defs/Program"},{"type":"null"}]},"diagnostics":{"items":{"$ref":"#/$defs/Diagnostic"},"type":"array"},"outcome":{"const":"analysis","type":"string"}},"required":["ast","diagnostics","outcome"],"type":"object"},{"additionalProperties":false,"description":"Agotamiento de un presupuesto del análisis: no es un diagnóstico del programa, corresponde a `analysis_limit_exceeded`.","properties":{"limit":{"$ref":"#/$defs/LimitKind"},"maximum":{"format":"uint32","minimum":0,"type":"integer"},"outcome":{"const":"limit_exceeded","type":"string"}},"required":["limit","maximum","outcome"],"type":"object"}],"title":"LanguageResult"};
const schema115 = {"enum":["source_bytes","nesting_depth","ast_nodes"],"type":"string"};
const func0 = Object.prototype.hasOwnProperty;
const schema32 = {"additionalProperties":false,"properties":{"bindings":{"items":{"$ref":"#/$defs/BindingDeclaration"},"type":"array"},"id":{"$ref":"#/$defs/NodeId"},"main":{"$ref":"#/$defs/MainFunction"},"scopes":{"items":{"$ref":"#/$defs/ScopeDeclaration"},"type":"array"},"span":{"$ref":"#/$defs/Span"}},"required":["bindings","id","main","scopes","span"],"type":"object"};
const schema34 = {"description":"Identidad opaca de un nodo del AST, asignada en preorden.","pattern":"^node:(0|[1-9][0-9]*)$","type":"string"};
const schema37 = {"additionalProperties":false,"description":"Intervalo semiabierto `[start, end)` en unidades de código UTF-16 sobre la fuente original.","properties":{"end":{"format":"uint32","minimum":0,"type":"integer"},"start":{"format":"uint32","minimum":0,"type":"integer"}},"required":["end","start"],"type":"object"};
const schema33 = {"additionalProperties":false,"properties":{"declarationId":{"$ref":"#/$defs/NodeId"},"id":{"$ref":"#/$defs/BindingId"},"mutable":{"type":"boolean"},"name":{"type":"string"},"scopeId":{"$ref":"#/$defs/ScopeId"},"span":{"$ref":"#/$defs/Span"},"type":{"anyOf":[{"$ref":"#/$defs/TypeName"},{"type":"null"}]}},"required":["declarationId","id","mutable","name","scopeId","span","type"],"type":"object"};
const schema35 = {"description":"Identidad opaca de un binding, asignada en orden de declaración.","pattern":"^binding:(0|[1-9][0-9]*)$","type":"string"};
const schema36 = {"description":"Identidad opaca de un ámbito léxico, asignada en preorden de bloques.","pattern":"^scope:(0|[1-9][0-9]*)$","type":"string"};
const schema38 = {"enum":["i32","bool","String","&i32","&bool","&String","&mut i32","&mut bool","&mut String"],"type":"string"};
const pattern4 = new RegExp("^node:(0|[1-9][0-9]*)$", "u");
const pattern5 = new RegExp("^binding:(0|[1-9][0-9]*)$", "u");
const pattern6 = new RegExp("^scope:(0|[1-9][0-9]*)$", "u");
const formats0 = integerFormats.uint32;

function validate22(data, {instancePath="", parentData, parentDataProperty, rootData=data, dynamicAnchors={}}={}){
let vErrors = null;
let errors = 0;
const evaluated0 = validate22.evaluated;
if(evaluated0.dynamicProps){
evaluated0.props = undefined;
}
if(evaluated0.dynamicItems){
evaluated0.items = undefined;
}
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.declarationId === undefined) || (!(func0.call(data, "declarationId")))){
const err0 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "declarationId"},message:"must have required property '"+"declarationId"+"'"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err1 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
if((data.mutable === undefined) || (!(func0.call(data, "mutable")))){
const err2 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "mutable"},message:"must have required property '"+"mutable"+"'"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
if((data.name === undefined) || (!(func0.call(data, "name")))){
const err3 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "name"},message:"must have required property '"+"name"+"'"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
if((data.scopeId === undefined) || (!(func0.call(data, "scopeId")))){
const err4 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "scopeId"},message:"must have required property '"+"scopeId"+"'"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err5 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
if((data.type === undefined) || (!(func0.call(data, "type")))){
const err6 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "type"},message:"must have required property '"+"type"+"'"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
for(const key0 of Object.keys(data)){
if(!(((((((key0 === "declarationId") || (key0 === "id")) || (key0 === "mutable")) || (key0 === "name")) || (key0 === "scopeId")) || (key0 === "span")) || (key0 === "type"))){
const err7 = {instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
}
if(data.declarationId !== undefined && func0.call(data, "declarationId")){
let data0 = data.declarationId;
if(typeof data0 === "string"){
if(!pattern4.test(data0)){
const err8 = {instancePath:instancePath+"/declarationId",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
}
else {
const err9 = {instancePath:instancePath+"/declarationId",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data1 = data.id;
if(typeof data1 === "string"){
if(!pattern5.test(data1)){
const err10 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/BindingId/pattern",keyword:"pattern",params:{pattern: "^binding:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^binding:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
}
else {
const err11 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/BindingId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
}
if(data.mutable !== undefined && func0.call(data, "mutable")){
if(typeof data.mutable !== "boolean"){
const err12 = {instancePath:instancePath+"/mutable",schemaPath:"#/properties/mutable/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
}
if(data.name !== undefined && func0.call(data, "name")){
if(typeof data.name !== "string"){
const err13 = {instancePath:instancePath+"/name",schemaPath:"#/properties/name/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
}
if(data.scopeId !== undefined && func0.call(data, "scopeId")){
let data4 = data.scopeId;
if(typeof data4 === "string"){
if(!pattern6.test(data4)){
const err14 = {instancePath:instancePath+"/scopeId",schemaPath:"#/$defs/ScopeId/pattern",keyword:"pattern",params:{pattern: "^scope:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^scope:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
}
else {
const err15 = {instancePath:instancePath+"/scopeId",schemaPath:"#/$defs/ScopeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data5 = data.span;
if(data5 && typeof data5 == "object" && !Array.isArray(data5)){
if((data5.end === undefined) || (!(func0.call(data5, "end")))){
const err16 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
if((data5.start === undefined) || (!(func0.call(data5, "start")))){
const err17 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
}
for(const key1 of Object.keys(data5)){
if(!((key1 === "end") || (key1 === "start"))){
const err18 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err18];
}
else {
vErrors.push(err18);
}
errors++;
}
}
if(data5.end !== undefined && func0.call(data5, "end")){
let data6 = data5.end;
if(!(((typeof data6 == "number") && (!(data6 % 1) && !isNaN(data6))) && (isFinite(data6)))){
const err19 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err19];
}
else {
vErrors.push(err19);
}
errors++;
}
if((typeof data6 == "number") && (isFinite(data6))){
if(data6 < 0 || isNaN(data6)){
const err20 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err20];
}
else {
vErrors.push(err20);
}
errors++;
}
if(!(formats0.validate(data6))){
const err21 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err21];
}
else {
vErrors.push(err21);
}
errors++;
}
}
}
if(data5.start !== undefined && func0.call(data5, "start")){
let data7 = data5.start;
if(!(((typeof data7 == "number") && (!(data7 % 1) && !isNaN(data7))) && (isFinite(data7)))){
const err22 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err22];
}
else {
vErrors.push(err22);
}
errors++;
}
if((typeof data7 == "number") && (isFinite(data7))){
if(data7 < 0 || isNaN(data7)){
const err23 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err23];
}
else {
vErrors.push(err23);
}
errors++;
}
if(!(formats0.validate(data7))){
const err24 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err24];
}
else {
vErrors.push(err24);
}
errors++;
}
}
}
}
else {
const err25 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err25];
}
else {
vErrors.push(err25);
}
errors++;
}
}
if(data.type !== undefined && func0.call(data, "type")){
let data8 = data.type;
const _errs24 = errors;
let valid6 = false;
const _errs25 = errors;
if(typeof data8 !== "string"){
const err26 = {instancePath:instancePath+"/type",schemaPath:"#/$defs/TypeName/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err26];
}
else {
vErrors.push(err26);
}
errors++;
}
if(!(((((((((data8 === "i32") || (data8 === "bool")) || (data8 === "String")) || (data8 === "&i32")) || (data8 === "&bool")) || (data8 === "&String")) || (data8 === "&mut i32")) || (data8 === "&mut bool")) || (data8 === "&mut String"))){
const err27 = {instancePath:instancePath+"/type",schemaPath:"#/$defs/TypeName/enum",keyword:"enum",params:{allowedValues: schema38.enum},message:"must be equal to one of the allowed values"};
if(vErrors === null){
vErrors = [err27];
}
else {
vErrors.push(err27);
}
errors++;
}
var _valid0 = _errs25 === errors;
valid6 = valid6 || _valid0;
const _errs28 = errors;
if(data8 !== null){
const err28 = {instancePath:instancePath+"/type",schemaPath:"#/properties/type/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err28];
}
else {
vErrors.push(err28);
}
errors++;
}
var _valid0 = _errs28 === errors;
valid6 = valid6 || _valid0;
if(!valid6){
const err29 = {instancePath:instancePath+"/type",schemaPath:"#/properties/type/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err29];
}
else {
vErrors.push(err29);
}
errors++;
}
else {
errors = _errs24;
if(vErrors !== null){
if(_errs24){
vErrors.length = _errs24;
}
else {
vErrors = null;
}
}
}
}
}
else {
const err30 = {instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err30];
}
else {
vErrors.push(err30);
}
errors++;
}
validate22.errors = vErrors;
return errors === 0;
}
validate22.evaluated = {"props":true,"dynamicProps":false,"dynamicItems":false};

const schema40 = {"additionalProperties":false,"properties":{"body":{"$ref":"#/$defs/Block"},"id":{"$ref":"#/$defs/NodeId"},"nameSpan":{"$ref":"#/$defs/Span"},"span":{"$ref":"#/$defs/Span"}},"required":["body","id","nameSpan","span"],"type":"object"};
const schema41 = {"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"scopeId":{"$ref":"#/$defs/ScopeId"},"span":{"$ref":"#/$defs/Span"},"statements":{"items":{"$ref":"#/$defs/Statement"},"type":"array"}},"required":["id","scopeId","span","statements"],"type":"object"};
const schema45 = {"oneOf":[{"additionalProperties":false,"properties":{"bindingId":{"$ref":"#/$defs/BindingId"},"id":{"$ref":"#/$defs/NodeId"},"initializer":{"$ref":"#/$defs/Expression"},"kind":{"const":"let","type":"string"},"mutable":{"type":"boolean"},"name":{"type":"string"},"nameSpan":{"$ref":"#/$defs/Span"},"span":{"$ref":"#/$defs/Span"},"typeAnnotation":{"anyOf":[{"$ref":"#/$defs/TypeAnnotation"},{"type":"null"}]}},"required":["bindingId","id","initializer","kind","mutable","name","nameSpan","span","typeAnnotation"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"assign","type":"string"},"span":{"$ref":"#/$defs/Span"},"target":{"$ref":"#/$defs/AssignTarget"},"value":{"$ref":"#/$defs/Expression"}},"required":["id","kind","span","target","value"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"block","type":"string"},"scopeId":{"$ref":"#/$defs/ScopeId"},"span":{"$ref":"#/$defs/Span"},"statements":{"items":{"$ref":"#/$defs/Statement"},"type":"array"}},"required":["id","kind","scopeId","span","statements"],"type":"object"},{"additionalProperties":false,"properties":{"argument":{"anyOf":[{"$ref":"#/$defs/Expression"},{"type":"null"}]},"format":{"$ref":"#/$defs/StringLiteral"},"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"print","type":"string"},"pieces":{"items":{"$ref":"#/$defs/PrintPiece"},"type":"array"},"span":{"$ref":"#/$defs/Span"}},"required":["argument","format","id","kind","pieces","span"],"type":"object"},{"additionalProperties":false,"properties":{"expression":{"$ref":"#/$defs/Expression"},"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"expression","type":"string"},"span":{"$ref":"#/$defs/Span"}},"required":["expression","id","kind","span"],"type":"object"}]};
const schema96 = {"oneOf":[{"additionalProperties":false,"properties":{"kind":{"const":"text","type":"string"},"value":{"type":"string"}},"required":["kind","value"],"type":"object"},{"additionalProperties":false,"properties":{"kind":{"const":"argument","type":"string"}},"required":["kind"],"type":"object"}]};
const schema48 = {"oneOf":[{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"integer","type":"string"},"span":{"$ref":"#/$defs/Span"},"value":{"format":"int32","minimum":0,"type":"integer"}},"required":["id","kind","span","value"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"boolean","type":"string"},"span":{"$ref":"#/$defs/Span"},"value":{"type":"boolean"}},"required":["id","kind","span","value"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"string_literal","type":"string"},"span":{"$ref":"#/$defs/Span"},"value":{"type":"string"}},"required":["id","kind","span","value"],"type":"object"},{"additionalProperties":false,"properties":{"bindingId":{"anyOf":[{"$ref":"#/$defs/BindingId"},{"type":"null"}]},"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"identifier","type":"string"},"name":{"type":"string"},"span":{"$ref":"#/$defs/Span"}},"required":["bindingId","id","kind","name","span"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"binary","type":"string"},"left":{"$ref":"#/$defs/Expression"},"operator":{"$ref":"#/$defs/BinaryOperator"},"right":{"$ref":"#/$defs/Expression"},"span":{"$ref":"#/$defs/Span"}},"required":["id","kind","left","operator","right","span"],"type":"object"},{"additionalProperties":false,"properties":{"argument":{"$ref":"#/$defs/StringLiteral"},"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"string_from","type":"string"},"span":{"$ref":"#/$defs/Span"}},"required":["argument","id","kind","span"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"clone","type":"string"},"receiver":{"$ref":"#/$defs/Identifier"},"span":{"$ref":"#/$defs/Span"}},"required":["id","kind","receiver","span"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"borrow","type":"string"},"mutable":{"type":"boolean"},"span":{"$ref":"#/$defs/Span"},"target":{"$ref":"#/$defs/Identifier"}},"required":["id","kind","mutable","span","target"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"dereference","type":"string"},"reference":{"$ref":"#/$defs/Identifier"},"span":{"$ref":"#/$defs/Span"}},"required":["id","kind","reference","span"],"type":"object"},{"additionalProperties":false,"properties":{"argument":{"$ref":"#/$defs/StringLiteral"},"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"push_str","type":"string"},"receiver":{"$ref":"#/$defs/Identifier"},"span":{"$ref":"#/$defs/Span"}},"required":["argument","id","kind","receiver","span"],"type":"object"}]};
const schema59 = {"enum":["+","-","*"],"type":"string"};
const formats12 = integerFormats.int32;
const wrapper0 = {validate: validate27};
const schema61 = {"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"span":{"$ref":"#/$defs/Span"},"value":{"type":"string"}},"required":["id","span","value"],"type":"object"};

function validate28(data, {instancePath="", parentData, parentDataProperty, rootData=data, dynamicAnchors={}}={}){
let vErrors = null;
let errors = 0;
const evaluated0 = validate28.evaluated;
if(evaluated0.dynamicProps){
evaluated0.props = undefined;
}
if(evaluated0.dynamicItems){
evaluated0.items = undefined;
}
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err0 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err1 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
if((data.value === undefined) || (!(func0.call(data, "value")))){
const err2 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "value"},message:"must have required property '"+"value"+"'"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
for(const key0 of Object.keys(data)){
if(!(((key0 === "id") || (key0 === "span")) || (key0 === "value"))){
const err3 = {instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data0 = data.id;
if(typeof data0 === "string"){
if(!pattern4.test(data0)){
const err4 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
}
else {
const err5 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data1 = data.span;
if(data1 && typeof data1 == "object" && !Array.isArray(data1)){
if((data1.end === undefined) || (!(func0.call(data1, "end")))){
const err6 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
if((data1.start === undefined) || (!(func0.call(data1, "start")))){
const err7 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
for(const key1 of Object.keys(data1)){
if(!((key1 === "end") || (key1 === "start"))){
const err8 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
}
if(data1.end !== undefined && func0.call(data1, "end")){
let data2 = data1.end;
if(!(((typeof data2 == "number") && (!(data2 % 1) && !isNaN(data2))) && (isFinite(data2)))){
const err9 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
if((typeof data2 == "number") && (isFinite(data2))){
if(data2 < 0 || isNaN(data2)){
const err10 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
if(!(formats0.validate(data2))){
const err11 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
}
}
if(data1.start !== undefined && func0.call(data1, "start")){
let data3 = data1.start;
if(!(((typeof data3 == "number") && (!(data3 % 1) && !isNaN(data3))) && (isFinite(data3)))){
const err12 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
if((typeof data3 == "number") && (isFinite(data3))){
if(data3 < 0 || isNaN(data3)){
const err13 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
if(!(formats0.validate(data3))){
const err14 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
}
}
}
else {
const err15 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
}
if(data.value !== undefined && func0.call(data, "value")){
if(typeof data.value !== "string"){
const err16 = {instancePath:instancePath+"/value",schemaPath:"#/properties/value/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
}
}
else {
const err17 = {instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
}
validate28.errors = vErrors;
return errors === 0;
}
validate28.evaluated = {"props":true,"dynamicProps":false,"dynamicItems":false};

const schema67 = {"additionalProperties":false,"properties":{"bindingId":{"anyOf":[{"$ref":"#/$defs/BindingId"},{"type":"null"}]},"id":{"$ref":"#/$defs/NodeId"},"name":{"type":"string"},"span":{"$ref":"#/$defs/Span"}},"required":["bindingId","id","name","span"],"type":"object"};

function validate30(data, {instancePath="", parentData, parentDataProperty, rootData=data, dynamicAnchors={}}={}){
let vErrors = null;
let errors = 0;
const evaluated0 = validate30.evaluated;
if(evaluated0.dynamicProps){
evaluated0.props = undefined;
}
if(evaluated0.dynamicItems){
evaluated0.items = undefined;
}
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.bindingId === undefined) || (!(func0.call(data, "bindingId")))){
const err0 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "bindingId"},message:"must have required property '"+"bindingId"+"'"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err1 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
if((data.name === undefined) || (!(func0.call(data, "name")))){
const err2 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "name"},message:"must have required property '"+"name"+"'"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err3 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
for(const key0 of Object.keys(data)){
if(!((((key0 === "bindingId") || (key0 === "id")) || (key0 === "name")) || (key0 === "span"))){
const err4 = {instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
}
if(data.bindingId !== undefined && func0.call(data, "bindingId")){
let data0 = data.bindingId;
const _errs3 = errors;
let valid1 = false;
const _errs4 = errors;
if(typeof data0 === "string"){
if(!pattern5.test(data0)){
const err5 = {instancePath:instancePath+"/bindingId",schemaPath:"#/$defs/BindingId/pattern",keyword:"pattern",params:{pattern: "^binding:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^binding:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
}
else {
const err6 = {instancePath:instancePath+"/bindingId",schemaPath:"#/$defs/BindingId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
var _valid0 = _errs4 === errors;
valid1 = valid1 || _valid0;
const _errs7 = errors;
if(data0 !== null){
const err7 = {instancePath:instancePath+"/bindingId",schemaPath:"#/properties/bindingId/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
var _valid0 = _errs7 === errors;
valid1 = valid1 || _valid0;
if(!valid1){
const err8 = {instancePath:instancePath+"/bindingId",schemaPath:"#/properties/bindingId/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
else {
errors = _errs3;
if(vErrors !== null){
if(_errs3){
vErrors.length = _errs3;
}
else {
vErrors = null;
}
}
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data1 = data.id;
if(typeof data1 === "string"){
if(!pattern4.test(data1)){
const err9 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
}
else {
const err10 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
}
if(data.name !== undefined && func0.call(data, "name")){
if(typeof data.name !== "string"){
const err11 = {instancePath:instancePath+"/name",schemaPath:"#/properties/name/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data3 = data.span;
if(data3 && typeof data3 == "object" && !Array.isArray(data3)){
if((data3.end === undefined) || (!(func0.call(data3, "end")))){
const err12 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
if((data3.start === undefined) || (!(func0.call(data3, "start")))){
const err13 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
for(const key1 of Object.keys(data3)){
if(!((key1 === "end") || (key1 === "start"))){
const err14 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
}
if(data3.end !== undefined && func0.call(data3, "end")){
let data4 = data3.end;
if(!(((typeof data4 == "number") && (!(data4 % 1) && !isNaN(data4))) && (isFinite(data4)))){
const err15 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
if((typeof data4 == "number") && (isFinite(data4))){
if(data4 < 0 || isNaN(data4)){
const err16 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
if(!(formats0.validate(data4))){
const err17 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
}
}
}
if(data3.start !== undefined && func0.call(data3, "start")){
let data5 = data3.start;
if(!(((typeof data5 == "number") && (!(data5 % 1) && !isNaN(data5))) && (isFinite(data5)))){
const err18 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err18];
}
else {
vErrors.push(err18);
}
errors++;
}
if((typeof data5 == "number") && (isFinite(data5))){
if(data5 < 0 || isNaN(data5)){
const err19 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err19];
}
else {
vErrors.push(err19);
}
errors++;
}
if(!(formats0.validate(data5))){
const err20 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err20];
}
else {
vErrors.push(err20);
}
errors++;
}
}
}
}
else {
const err21 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err21];
}
else {
vErrors.push(err21);
}
errors++;
}
}
}
else {
const err22 = {instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err22];
}
else {
vErrors.push(err22);
}
errors++;
}
validate30.errors = vErrors;
return errors === 0;
}
validate30.evaluated = {"props":true,"dynamicProps":false,"dynamicItems":false};


function validate27(data, {instancePath="", parentData, parentDataProperty, rootData=data, dynamicAnchors={}}={}){
let vErrors = null;
let errors = 0;
const evaluated0 = validate27.evaluated;
if(evaluated0.dynamicProps){
evaluated0.props = undefined;
}
if(evaluated0.dynamicItems){
evaluated0.items = undefined;
}
const _errs0 = errors;
let valid0 = false;
let passing0 = null;
const _errs1 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err0 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err1 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err2 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
if((data.value === undefined) || (!(func0.call(data, "value")))){
const err3 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "value"},message:"must have required property '"+"value"+"'"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
for(const key0 of Object.keys(data)){
if(!((((key0 === "id") || (key0 === "kind")) || (key0 === "span")) || (key0 === "value"))){
const err4 = {instancePath,schemaPath:"#/oneOf/0/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data0 = data.id;
if(typeof data0 === "string"){
if(!pattern4.test(data0)){
const err5 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
}
else {
const err6 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data1 = data.kind;
if(typeof data1 !== "string"){
const err7 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/0/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
if("integer" !== data1){
const err8 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/0/properties/kind/const",keyword:"const",params:{allowedValue: "integer"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data2 = data.span;
if(data2 && typeof data2 == "object" && !Array.isArray(data2)){
if((data2.end === undefined) || (!(func0.call(data2, "end")))){
const err9 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
if((data2.start === undefined) || (!(func0.call(data2, "start")))){
const err10 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
for(const key1 of Object.keys(data2)){
if(!((key1 === "end") || (key1 === "start"))){
const err11 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
}
if(data2.end !== undefined && func0.call(data2, "end")){
let data3 = data2.end;
if(!(((typeof data3 == "number") && (!(data3 % 1) && !isNaN(data3))) && (isFinite(data3)))){
const err12 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
if((typeof data3 == "number") && (isFinite(data3))){
if(data3 < 0 || isNaN(data3)){
const err13 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
if(!(formats0.validate(data3))){
const err14 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
}
}
if(data2.start !== undefined && func0.call(data2, "start")){
let data4 = data2.start;
if(!(((typeof data4 == "number") && (!(data4 % 1) && !isNaN(data4))) && (isFinite(data4)))){
const err15 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
if((typeof data4 == "number") && (isFinite(data4))){
if(data4 < 0 || isNaN(data4)){
const err16 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
if(!(formats0.validate(data4))){
const err17 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
}
}
}
}
else {
const err18 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err18];
}
else {
vErrors.push(err18);
}
errors++;
}
}
if(data.value !== undefined && func0.call(data, "value")){
let data5 = data.value;
if(!(((typeof data5 == "number") && (!(data5 % 1) && !isNaN(data5))) && (isFinite(data5)))){
const err19 = {instancePath:instancePath+"/value",schemaPath:"#/oneOf/0/properties/value/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err19];
}
else {
vErrors.push(err19);
}
errors++;
}
if((typeof data5 == "number") && (isFinite(data5))){
if(data5 < 0 || isNaN(data5)){
const err20 = {instancePath:instancePath+"/value",schemaPath:"#/oneOf/0/properties/value/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err20];
}
else {
vErrors.push(err20);
}
errors++;
}
if(!(formats12.validate(data5))){
const err21 = {instancePath:instancePath+"/value",schemaPath:"#/oneOf/0/properties/value/format",keyword:"format",params:{format: "int32"},message:"must match format \""+"int32"+"\""};
if(vErrors === null){
vErrors = [err21];
}
else {
vErrors.push(err21);
}
errors++;
}
}
}
}
else {
const err22 = {instancePath,schemaPath:"#/oneOf/0/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err22];
}
else {
vErrors.push(err22);
}
errors++;
}
var _valid0 = _errs1 === errors;
if(_valid0){
valid0 = true;
passing0 = 0;
var props0 = true;
}
const _errs19 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err23 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err23];
}
else {
vErrors.push(err23);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err24 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err24];
}
else {
vErrors.push(err24);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err25 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err25];
}
else {
vErrors.push(err25);
}
errors++;
}
if((data.value === undefined) || (!(func0.call(data, "value")))){
const err26 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "value"},message:"must have required property '"+"value"+"'"};
if(vErrors === null){
vErrors = [err26];
}
else {
vErrors.push(err26);
}
errors++;
}
for(const key2 of Object.keys(data)){
if(!((((key2 === "id") || (key2 === "kind")) || (key2 === "span")) || (key2 === "value"))){
const err27 = {instancePath,schemaPath:"#/oneOf/1/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key2},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err27];
}
else {
vErrors.push(err27);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data6 = data.id;
if(typeof data6 === "string"){
if(!pattern4.test(data6)){
const err28 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err28];
}
else {
vErrors.push(err28);
}
errors++;
}
}
else {
const err29 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err29];
}
else {
vErrors.push(err29);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data7 = data.kind;
if(typeof data7 !== "string"){
const err30 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/1/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err30];
}
else {
vErrors.push(err30);
}
errors++;
}
if("boolean" !== data7){
const err31 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/1/properties/kind/const",keyword:"const",params:{allowedValue: "boolean"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err31];
}
else {
vErrors.push(err31);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data8 = data.span;
if(data8 && typeof data8 == "object" && !Array.isArray(data8)){
if((data8.end === undefined) || (!(func0.call(data8, "end")))){
const err32 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err32];
}
else {
vErrors.push(err32);
}
errors++;
}
if((data8.start === undefined) || (!(func0.call(data8, "start")))){
const err33 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err33];
}
else {
vErrors.push(err33);
}
errors++;
}
for(const key3 of Object.keys(data8)){
if(!((key3 === "end") || (key3 === "start"))){
const err34 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key3},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err34];
}
else {
vErrors.push(err34);
}
errors++;
}
}
if(data8.end !== undefined && func0.call(data8, "end")){
let data9 = data8.end;
if(!(((typeof data9 == "number") && (!(data9 % 1) && !isNaN(data9))) && (isFinite(data9)))){
const err35 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err35];
}
else {
vErrors.push(err35);
}
errors++;
}
if((typeof data9 == "number") && (isFinite(data9))){
if(data9 < 0 || isNaN(data9)){
const err36 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err36];
}
else {
vErrors.push(err36);
}
errors++;
}
if(!(formats0.validate(data9))){
const err37 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err37];
}
else {
vErrors.push(err37);
}
errors++;
}
}
}
if(data8.start !== undefined && func0.call(data8, "start")){
let data10 = data8.start;
if(!(((typeof data10 == "number") && (!(data10 % 1) && !isNaN(data10))) && (isFinite(data10)))){
const err38 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err38];
}
else {
vErrors.push(err38);
}
errors++;
}
if((typeof data10 == "number") && (isFinite(data10))){
if(data10 < 0 || isNaN(data10)){
const err39 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err39];
}
else {
vErrors.push(err39);
}
errors++;
}
if(!(formats0.validate(data10))){
const err40 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err40];
}
else {
vErrors.push(err40);
}
errors++;
}
}
}
}
else {
const err41 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err41];
}
else {
vErrors.push(err41);
}
errors++;
}
}
if(data.value !== undefined && func0.call(data, "value")){
if(typeof data.value !== "boolean"){
const err42 = {instancePath:instancePath+"/value",schemaPath:"#/oneOf/1/properties/value/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"};
if(vErrors === null){
vErrors = [err42];
}
else {
vErrors.push(err42);
}
errors++;
}
}
}
else {
const err43 = {instancePath,schemaPath:"#/oneOf/1/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err43];
}
else {
vErrors.push(err43);
}
errors++;
}
var _valid0 = _errs19 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 1];
}
else {
if(_valid0){
valid0 = true;
passing0 = 1;
if(props0 !== true){
props0 = true;
}
}
const _errs37 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err44 = {instancePath,schemaPath:"#/oneOf/2/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err44];
}
else {
vErrors.push(err44);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err45 = {instancePath,schemaPath:"#/oneOf/2/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err45];
}
else {
vErrors.push(err45);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err46 = {instancePath,schemaPath:"#/oneOf/2/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err46];
}
else {
vErrors.push(err46);
}
errors++;
}
if((data.value === undefined) || (!(func0.call(data, "value")))){
const err47 = {instancePath,schemaPath:"#/oneOf/2/required",keyword:"required",params:{missingProperty: "value"},message:"must have required property '"+"value"+"'"};
if(vErrors === null){
vErrors = [err47];
}
else {
vErrors.push(err47);
}
errors++;
}
for(const key4 of Object.keys(data)){
if(!((((key4 === "id") || (key4 === "kind")) || (key4 === "span")) || (key4 === "value"))){
const err48 = {instancePath,schemaPath:"#/oneOf/2/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key4},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err48];
}
else {
vErrors.push(err48);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data12 = data.id;
if(typeof data12 === "string"){
if(!pattern4.test(data12)){
const err49 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err49];
}
else {
vErrors.push(err49);
}
errors++;
}
}
else {
const err50 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err50];
}
else {
vErrors.push(err50);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data13 = data.kind;
if(typeof data13 !== "string"){
const err51 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/2/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err51];
}
else {
vErrors.push(err51);
}
errors++;
}
if("string_literal" !== data13){
const err52 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/2/properties/kind/const",keyword:"const",params:{allowedValue: "string_literal"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err52];
}
else {
vErrors.push(err52);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data14 = data.span;
if(data14 && typeof data14 == "object" && !Array.isArray(data14)){
if((data14.end === undefined) || (!(func0.call(data14, "end")))){
const err53 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err53];
}
else {
vErrors.push(err53);
}
errors++;
}
if((data14.start === undefined) || (!(func0.call(data14, "start")))){
const err54 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err54];
}
else {
vErrors.push(err54);
}
errors++;
}
for(const key5 of Object.keys(data14)){
if(!((key5 === "end") || (key5 === "start"))){
const err55 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key5},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err55];
}
else {
vErrors.push(err55);
}
errors++;
}
}
if(data14.end !== undefined && func0.call(data14, "end")){
let data15 = data14.end;
if(!(((typeof data15 == "number") && (!(data15 % 1) && !isNaN(data15))) && (isFinite(data15)))){
const err56 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err56];
}
else {
vErrors.push(err56);
}
errors++;
}
if((typeof data15 == "number") && (isFinite(data15))){
if(data15 < 0 || isNaN(data15)){
const err57 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err57];
}
else {
vErrors.push(err57);
}
errors++;
}
if(!(formats0.validate(data15))){
const err58 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err58];
}
else {
vErrors.push(err58);
}
errors++;
}
}
}
if(data14.start !== undefined && func0.call(data14, "start")){
let data16 = data14.start;
if(!(((typeof data16 == "number") && (!(data16 % 1) && !isNaN(data16))) && (isFinite(data16)))){
const err59 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err59];
}
else {
vErrors.push(err59);
}
errors++;
}
if((typeof data16 == "number") && (isFinite(data16))){
if(data16 < 0 || isNaN(data16)){
const err60 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err60];
}
else {
vErrors.push(err60);
}
errors++;
}
if(!(formats0.validate(data16))){
const err61 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err61];
}
else {
vErrors.push(err61);
}
errors++;
}
}
}
}
else {
const err62 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err62];
}
else {
vErrors.push(err62);
}
errors++;
}
}
if(data.value !== undefined && func0.call(data, "value")){
if(typeof data.value !== "string"){
const err63 = {instancePath:instancePath+"/value",schemaPath:"#/oneOf/2/properties/value/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err63];
}
else {
vErrors.push(err63);
}
errors++;
}
}
}
else {
const err64 = {instancePath,schemaPath:"#/oneOf/2/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err64];
}
else {
vErrors.push(err64);
}
errors++;
}
var _valid0 = _errs37 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 2];
}
else {
if(_valid0){
valid0 = true;
passing0 = 2;
if(props0 !== true){
props0 = true;
}
}
const _errs55 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.bindingId === undefined) || (!(func0.call(data, "bindingId")))){
const err65 = {instancePath,schemaPath:"#/oneOf/3/required",keyword:"required",params:{missingProperty: "bindingId"},message:"must have required property '"+"bindingId"+"'"};
if(vErrors === null){
vErrors = [err65];
}
else {
vErrors.push(err65);
}
errors++;
}
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err66 = {instancePath,schemaPath:"#/oneOf/3/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err66];
}
else {
vErrors.push(err66);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err67 = {instancePath,schemaPath:"#/oneOf/3/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err67];
}
else {
vErrors.push(err67);
}
errors++;
}
if((data.name === undefined) || (!(func0.call(data, "name")))){
const err68 = {instancePath,schemaPath:"#/oneOf/3/required",keyword:"required",params:{missingProperty: "name"},message:"must have required property '"+"name"+"'"};
if(vErrors === null){
vErrors = [err68];
}
else {
vErrors.push(err68);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err69 = {instancePath,schemaPath:"#/oneOf/3/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err69];
}
else {
vErrors.push(err69);
}
errors++;
}
for(const key6 of Object.keys(data)){
if(!(((((key6 === "bindingId") || (key6 === "id")) || (key6 === "kind")) || (key6 === "name")) || (key6 === "span"))){
const err70 = {instancePath,schemaPath:"#/oneOf/3/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key6},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err70];
}
else {
vErrors.push(err70);
}
errors++;
}
}
if(data.bindingId !== undefined && func0.call(data, "bindingId")){
let data18 = data.bindingId;
const _errs59 = errors;
let valid14 = false;
const _errs60 = errors;
if(typeof data18 === "string"){
if(!pattern5.test(data18)){
const err71 = {instancePath:instancePath+"/bindingId",schemaPath:"#/$defs/BindingId/pattern",keyword:"pattern",params:{pattern: "^binding:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^binding:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err71];
}
else {
vErrors.push(err71);
}
errors++;
}
}
else {
const err72 = {instancePath:instancePath+"/bindingId",schemaPath:"#/$defs/BindingId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err72];
}
else {
vErrors.push(err72);
}
errors++;
}
var _valid1 = _errs60 === errors;
valid14 = valid14 || _valid1;
const _errs63 = errors;
if(data18 !== null){
const err73 = {instancePath:instancePath+"/bindingId",schemaPath:"#/oneOf/3/properties/bindingId/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err73];
}
else {
vErrors.push(err73);
}
errors++;
}
var _valid1 = _errs63 === errors;
valid14 = valid14 || _valid1;
if(!valid14){
const err74 = {instancePath:instancePath+"/bindingId",schemaPath:"#/oneOf/3/properties/bindingId/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err74];
}
else {
vErrors.push(err74);
}
errors++;
}
else {
errors = _errs59;
if(vErrors !== null){
if(_errs59){
vErrors.length = _errs59;
}
else {
vErrors = null;
}
}
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data19 = data.id;
if(typeof data19 === "string"){
if(!pattern4.test(data19)){
const err75 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err75];
}
else {
vErrors.push(err75);
}
errors++;
}
}
else {
const err76 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err76];
}
else {
vErrors.push(err76);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data20 = data.kind;
if(typeof data20 !== "string"){
const err77 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/3/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err77];
}
else {
vErrors.push(err77);
}
errors++;
}
if("identifier" !== data20){
const err78 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/3/properties/kind/const",keyword:"const",params:{allowedValue: "identifier"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err78];
}
else {
vErrors.push(err78);
}
errors++;
}
}
if(data.name !== undefined && func0.call(data, "name")){
if(typeof data.name !== "string"){
const err79 = {instancePath:instancePath+"/name",schemaPath:"#/oneOf/3/properties/name/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err79];
}
else {
vErrors.push(err79);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data22 = data.span;
if(data22 && typeof data22 == "object" && !Array.isArray(data22)){
if((data22.end === undefined) || (!(func0.call(data22, "end")))){
const err80 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err80];
}
else {
vErrors.push(err80);
}
errors++;
}
if((data22.start === undefined) || (!(func0.call(data22, "start")))){
const err81 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err81];
}
else {
vErrors.push(err81);
}
errors++;
}
for(const key7 of Object.keys(data22)){
if(!((key7 === "end") || (key7 === "start"))){
const err82 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key7},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err82];
}
else {
vErrors.push(err82);
}
errors++;
}
}
if(data22.end !== undefined && func0.call(data22, "end")){
let data23 = data22.end;
if(!(((typeof data23 == "number") && (!(data23 % 1) && !isNaN(data23))) && (isFinite(data23)))){
const err83 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err83];
}
else {
vErrors.push(err83);
}
errors++;
}
if((typeof data23 == "number") && (isFinite(data23))){
if(data23 < 0 || isNaN(data23)){
const err84 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err84];
}
else {
vErrors.push(err84);
}
errors++;
}
if(!(formats0.validate(data23))){
const err85 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err85];
}
else {
vErrors.push(err85);
}
errors++;
}
}
}
if(data22.start !== undefined && func0.call(data22, "start")){
let data24 = data22.start;
if(!(((typeof data24 == "number") && (!(data24 % 1) && !isNaN(data24))) && (isFinite(data24)))){
const err86 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err86];
}
else {
vErrors.push(err86);
}
errors++;
}
if((typeof data24 == "number") && (isFinite(data24))){
if(data24 < 0 || isNaN(data24)){
const err87 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err87];
}
else {
vErrors.push(err87);
}
errors++;
}
if(!(formats0.validate(data24))){
const err88 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err88];
}
else {
vErrors.push(err88);
}
errors++;
}
}
}
}
else {
const err89 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err89];
}
else {
vErrors.push(err89);
}
errors++;
}
}
}
else {
const err90 = {instancePath,schemaPath:"#/oneOf/3/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err90];
}
else {
vErrors.push(err90);
}
errors++;
}
var _valid0 = _errs55 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 3];
}
else {
if(_valid0){
valid0 = true;
passing0 = 3;
if(props0 !== true){
props0 = true;
}
}
const _errs80 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err91 = {instancePath,schemaPath:"#/oneOf/4/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err91];
}
else {
vErrors.push(err91);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err92 = {instancePath,schemaPath:"#/oneOf/4/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err92];
}
else {
vErrors.push(err92);
}
errors++;
}
if((data.left === undefined) || (!(func0.call(data, "left")))){
const err93 = {instancePath,schemaPath:"#/oneOf/4/required",keyword:"required",params:{missingProperty: "left"},message:"must have required property '"+"left"+"'"};
if(vErrors === null){
vErrors = [err93];
}
else {
vErrors.push(err93);
}
errors++;
}
if((data.operator === undefined) || (!(func0.call(data, "operator")))){
const err94 = {instancePath,schemaPath:"#/oneOf/4/required",keyword:"required",params:{missingProperty: "operator"},message:"must have required property '"+"operator"+"'"};
if(vErrors === null){
vErrors = [err94];
}
else {
vErrors.push(err94);
}
errors++;
}
if((data.right === undefined) || (!(func0.call(data, "right")))){
const err95 = {instancePath,schemaPath:"#/oneOf/4/required",keyword:"required",params:{missingProperty: "right"},message:"must have required property '"+"right"+"'"};
if(vErrors === null){
vErrors = [err95];
}
else {
vErrors.push(err95);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err96 = {instancePath,schemaPath:"#/oneOf/4/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err96];
}
else {
vErrors.push(err96);
}
errors++;
}
for(const key8 of Object.keys(data)){
if(!((((((key8 === "id") || (key8 === "kind")) || (key8 === "left")) || (key8 === "operator")) || (key8 === "right")) || (key8 === "span"))){
const err97 = {instancePath,schemaPath:"#/oneOf/4/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key8},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err97];
}
else {
vErrors.push(err97);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data25 = data.id;
if(typeof data25 === "string"){
if(!pattern4.test(data25)){
const err98 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err98];
}
else {
vErrors.push(err98);
}
errors++;
}
}
else {
const err99 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err99];
}
else {
vErrors.push(err99);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data26 = data.kind;
if(typeof data26 !== "string"){
const err100 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/4/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err100];
}
else {
vErrors.push(err100);
}
errors++;
}
if("binary" !== data26){
const err101 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/4/properties/kind/const",keyword:"const",params:{allowedValue: "binary"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err101];
}
else {
vErrors.push(err101);
}
errors++;
}
}
if(data.left !== undefined && func0.call(data, "left")){
if(!(wrapper0.validate(data.left, {instancePath:instancePath+"/left",parentData:data,parentDataProperty:"left",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? wrapper0.validate.errors : vErrors.concat(wrapper0.validate.errors);
errors = vErrors.length;
}
}
if(data.operator !== undefined && func0.call(data, "operator")){
let data28 = data.operator;
if(typeof data28 !== "string"){
const err102 = {instancePath:instancePath+"/operator",schemaPath:"#/$defs/BinaryOperator/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err102];
}
else {
vErrors.push(err102);
}
errors++;
}
if(!(((data28 === "+") || (data28 === "-")) || (data28 === "*"))){
const err103 = {instancePath:instancePath+"/operator",schemaPath:"#/$defs/BinaryOperator/enum",keyword:"enum",params:{allowedValues: schema59.enum},message:"must be equal to one of the allowed values"};
if(vErrors === null){
vErrors = [err103];
}
else {
vErrors.push(err103);
}
errors++;
}
}
if(data.right !== undefined && func0.call(data, "right")){
if(!(wrapper0.validate(data.right, {instancePath:instancePath+"/right",parentData:data,parentDataProperty:"right",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? wrapper0.validate.errors : vErrors.concat(wrapper0.validate.errors);
errors = vErrors.length;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data30 = data.span;
if(data30 && typeof data30 == "object" && !Array.isArray(data30)){
if((data30.end === undefined) || (!(func0.call(data30, "end")))){
const err104 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err104];
}
else {
vErrors.push(err104);
}
errors++;
}
if((data30.start === undefined) || (!(func0.call(data30, "start")))){
const err105 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err105];
}
else {
vErrors.push(err105);
}
errors++;
}
for(const key9 of Object.keys(data30)){
if(!((key9 === "end") || (key9 === "start"))){
const err106 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key9},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err106];
}
else {
vErrors.push(err106);
}
errors++;
}
}
if(data30.end !== undefined && func0.call(data30, "end")){
let data31 = data30.end;
if(!(((typeof data31 == "number") && (!(data31 % 1) && !isNaN(data31))) && (isFinite(data31)))){
const err107 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err107];
}
else {
vErrors.push(err107);
}
errors++;
}
if((typeof data31 == "number") && (isFinite(data31))){
if(data31 < 0 || isNaN(data31)){
const err108 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err108];
}
else {
vErrors.push(err108);
}
errors++;
}
if(!(formats0.validate(data31))){
const err109 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err109];
}
else {
vErrors.push(err109);
}
errors++;
}
}
}
if(data30.start !== undefined && func0.call(data30, "start")){
let data32 = data30.start;
if(!(((typeof data32 == "number") && (!(data32 % 1) && !isNaN(data32))) && (isFinite(data32)))){
const err110 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err110];
}
else {
vErrors.push(err110);
}
errors++;
}
if((typeof data32 == "number") && (isFinite(data32))){
if(data32 < 0 || isNaN(data32)){
const err111 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err111];
}
else {
vErrors.push(err111);
}
errors++;
}
if(!(formats0.validate(data32))){
const err112 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err112];
}
else {
vErrors.push(err112);
}
errors++;
}
}
}
}
else {
const err113 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err113];
}
else {
vErrors.push(err113);
}
errors++;
}
}
}
else {
const err114 = {instancePath,schemaPath:"#/oneOf/4/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err114];
}
else {
vErrors.push(err114);
}
errors++;
}
var _valid0 = _errs80 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 4];
}
else {
if(_valid0){
valid0 = true;
passing0 = 4;
if(props0 !== true){
props0 = true;
}
}
const _errs101 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.argument === undefined) || (!(func0.call(data, "argument")))){
const err115 = {instancePath,schemaPath:"#/oneOf/5/required",keyword:"required",params:{missingProperty: "argument"},message:"must have required property '"+"argument"+"'"};
if(vErrors === null){
vErrors = [err115];
}
else {
vErrors.push(err115);
}
errors++;
}
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err116 = {instancePath,schemaPath:"#/oneOf/5/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err116];
}
else {
vErrors.push(err116);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err117 = {instancePath,schemaPath:"#/oneOf/5/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err117];
}
else {
vErrors.push(err117);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err118 = {instancePath,schemaPath:"#/oneOf/5/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err118];
}
else {
vErrors.push(err118);
}
errors++;
}
for(const key10 of Object.keys(data)){
if(!((((key10 === "argument") || (key10 === "id")) || (key10 === "kind")) || (key10 === "span"))){
const err119 = {instancePath,schemaPath:"#/oneOf/5/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key10},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err119];
}
else {
vErrors.push(err119);
}
errors++;
}
}
if(data.argument !== undefined && func0.call(data, "argument")){
if(!(validate28(data.argument, {instancePath:instancePath+"/argument",parentData:data,parentDataProperty:"argument",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate28.errors : vErrors.concat(validate28.errors);
errors = vErrors.length;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data34 = data.id;
if(typeof data34 === "string"){
if(!pattern4.test(data34)){
const err120 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err120];
}
else {
vErrors.push(err120);
}
errors++;
}
}
else {
const err121 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err121];
}
else {
vErrors.push(err121);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data35 = data.kind;
if(typeof data35 !== "string"){
const err122 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/5/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err122];
}
else {
vErrors.push(err122);
}
errors++;
}
if("string_from" !== data35){
const err123 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/5/properties/kind/const",keyword:"const",params:{allowedValue: "string_from"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err123];
}
else {
vErrors.push(err123);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data36 = data.span;
if(data36 && typeof data36 == "object" && !Array.isArray(data36)){
if((data36.end === undefined) || (!(func0.call(data36, "end")))){
const err124 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err124];
}
else {
vErrors.push(err124);
}
errors++;
}
if((data36.start === undefined) || (!(func0.call(data36, "start")))){
const err125 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err125];
}
else {
vErrors.push(err125);
}
errors++;
}
for(const key11 of Object.keys(data36)){
if(!((key11 === "end") || (key11 === "start"))){
const err126 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key11},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err126];
}
else {
vErrors.push(err126);
}
errors++;
}
}
if(data36.end !== undefined && func0.call(data36, "end")){
let data37 = data36.end;
if(!(((typeof data37 == "number") && (!(data37 % 1) && !isNaN(data37))) && (isFinite(data37)))){
const err127 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err127];
}
else {
vErrors.push(err127);
}
errors++;
}
if((typeof data37 == "number") && (isFinite(data37))){
if(data37 < 0 || isNaN(data37)){
const err128 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err128];
}
else {
vErrors.push(err128);
}
errors++;
}
if(!(formats0.validate(data37))){
const err129 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err129];
}
else {
vErrors.push(err129);
}
errors++;
}
}
}
if(data36.start !== undefined && func0.call(data36, "start")){
let data38 = data36.start;
if(!(((typeof data38 == "number") && (!(data38 % 1) && !isNaN(data38))) && (isFinite(data38)))){
const err130 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err130];
}
else {
vErrors.push(err130);
}
errors++;
}
if((typeof data38 == "number") && (isFinite(data38))){
if(data38 < 0 || isNaN(data38)){
const err131 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err131];
}
else {
vErrors.push(err131);
}
errors++;
}
if(!(formats0.validate(data38))){
const err132 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err132];
}
else {
vErrors.push(err132);
}
errors++;
}
}
}
}
else {
const err133 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err133];
}
else {
vErrors.push(err133);
}
errors++;
}
}
}
else {
const err134 = {instancePath,schemaPath:"#/oneOf/5/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err134];
}
else {
vErrors.push(err134);
}
errors++;
}
var _valid0 = _errs101 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 5];
}
else {
if(_valid0){
valid0 = true;
passing0 = 5;
if(props0 !== true){
props0 = true;
}
}
const _errs118 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err135 = {instancePath,schemaPath:"#/oneOf/6/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err135];
}
else {
vErrors.push(err135);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err136 = {instancePath,schemaPath:"#/oneOf/6/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err136];
}
else {
vErrors.push(err136);
}
errors++;
}
if((data.receiver === undefined) || (!(func0.call(data, "receiver")))){
const err137 = {instancePath,schemaPath:"#/oneOf/6/required",keyword:"required",params:{missingProperty: "receiver"},message:"must have required property '"+"receiver"+"'"};
if(vErrors === null){
vErrors = [err137];
}
else {
vErrors.push(err137);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err138 = {instancePath,schemaPath:"#/oneOf/6/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err138];
}
else {
vErrors.push(err138);
}
errors++;
}
for(const key12 of Object.keys(data)){
if(!((((key12 === "id") || (key12 === "kind")) || (key12 === "receiver")) || (key12 === "span"))){
const err139 = {instancePath,schemaPath:"#/oneOf/6/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key12},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err139];
}
else {
vErrors.push(err139);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data39 = data.id;
if(typeof data39 === "string"){
if(!pattern4.test(data39)){
const err140 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err140];
}
else {
vErrors.push(err140);
}
errors++;
}
}
else {
const err141 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err141];
}
else {
vErrors.push(err141);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data40 = data.kind;
if(typeof data40 !== "string"){
const err142 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/6/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err142];
}
else {
vErrors.push(err142);
}
errors++;
}
if("clone" !== data40){
const err143 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/6/properties/kind/const",keyword:"const",params:{allowedValue: "clone"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err143];
}
else {
vErrors.push(err143);
}
errors++;
}
}
if(data.receiver !== undefined && func0.call(data, "receiver")){
if(!(validate30(data.receiver, {instancePath:instancePath+"/receiver",parentData:data,parentDataProperty:"receiver",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate30.errors : vErrors.concat(validate30.errors);
errors = vErrors.length;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data42 = data.span;
if(data42 && typeof data42 == "object" && !Array.isArray(data42)){
if((data42.end === undefined) || (!(func0.call(data42, "end")))){
const err144 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err144];
}
else {
vErrors.push(err144);
}
errors++;
}
if((data42.start === undefined) || (!(func0.call(data42, "start")))){
const err145 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err145];
}
else {
vErrors.push(err145);
}
errors++;
}
for(const key13 of Object.keys(data42)){
if(!((key13 === "end") || (key13 === "start"))){
const err146 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key13},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err146];
}
else {
vErrors.push(err146);
}
errors++;
}
}
if(data42.end !== undefined && func0.call(data42, "end")){
let data43 = data42.end;
if(!(((typeof data43 == "number") && (!(data43 % 1) && !isNaN(data43))) && (isFinite(data43)))){
const err147 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err147];
}
else {
vErrors.push(err147);
}
errors++;
}
if((typeof data43 == "number") && (isFinite(data43))){
if(data43 < 0 || isNaN(data43)){
const err148 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err148];
}
else {
vErrors.push(err148);
}
errors++;
}
if(!(formats0.validate(data43))){
const err149 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err149];
}
else {
vErrors.push(err149);
}
errors++;
}
}
}
if(data42.start !== undefined && func0.call(data42, "start")){
let data44 = data42.start;
if(!(((typeof data44 == "number") && (!(data44 % 1) && !isNaN(data44))) && (isFinite(data44)))){
const err150 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err150];
}
else {
vErrors.push(err150);
}
errors++;
}
if((typeof data44 == "number") && (isFinite(data44))){
if(data44 < 0 || isNaN(data44)){
const err151 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err151];
}
else {
vErrors.push(err151);
}
errors++;
}
if(!(formats0.validate(data44))){
const err152 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err152];
}
else {
vErrors.push(err152);
}
errors++;
}
}
}
}
else {
const err153 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err153];
}
else {
vErrors.push(err153);
}
errors++;
}
}
}
else {
const err154 = {instancePath,schemaPath:"#/oneOf/6/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err154];
}
else {
vErrors.push(err154);
}
errors++;
}
var _valid0 = _errs118 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 6];
}
else {
if(_valid0){
valid0 = true;
passing0 = 6;
if(props0 !== true){
props0 = true;
}
}
const _errs135 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err155 = {instancePath,schemaPath:"#/oneOf/7/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err155];
}
else {
vErrors.push(err155);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err156 = {instancePath,schemaPath:"#/oneOf/7/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err156];
}
else {
vErrors.push(err156);
}
errors++;
}
if((data.mutable === undefined) || (!(func0.call(data, "mutable")))){
const err157 = {instancePath,schemaPath:"#/oneOf/7/required",keyword:"required",params:{missingProperty: "mutable"},message:"must have required property '"+"mutable"+"'"};
if(vErrors === null){
vErrors = [err157];
}
else {
vErrors.push(err157);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err158 = {instancePath,schemaPath:"#/oneOf/7/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err158];
}
else {
vErrors.push(err158);
}
errors++;
}
if((data.target === undefined) || (!(func0.call(data, "target")))){
const err159 = {instancePath,schemaPath:"#/oneOf/7/required",keyword:"required",params:{missingProperty: "target"},message:"must have required property '"+"target"+"'"};
if(vErrors === null){
vErrors = [err159];
}
else {
vErrors.push(err159);
}
errors++;
}
for(const key14 of Object.keys(data)){
if(!(((((key14 === "id") || (key14 === "kind")) || (key14 === "mutable")) || (key14 === "span")) || (key14 === "target"))){
const err160 = {instancePath,schemaPath:"#/oneOf/7/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key14},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err160];
}
else {
vErrors.push(err160);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data45 = data.id;
if(typeof data45 === "string"){
if(!pattern4.test(data45)){
const err161 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err161];
}
else {
vErrors.push(err161);
}
errors++;
}
}
else {
const err162 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err162];
}
else {
vErrors.push(err162);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data46 = data.kind;
if(typeof data46 !== "string"){
const err163 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/7/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err163];
}
else {
vErrors.push(err163);
}
errors++;
}
if("borrow" !== data46){
const err164 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/7/properties/kind/const",keyword:"const",params:{allowedValue: "borrow"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err164];
}
else {
vErrors.push(err164);
}
errors++;
}
}
if(data.mutable !== undefined && func0.call(data, "mutable")){
if(typeof data.mutable !== "boolean"){
const err165 = {instancePath:instancePath+"/mutable",schemaPath:"#/oneOf/7/properties/mutable/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"};
if(vErrors === null){
vErrors = [err165];
}
else {
vErrors.push(err165);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data48 = data.span;
if(data48 && typeof data48 == "object" && !Array.isArray(data48)){
if((data48.end === undefined) || (!(func0.call(data48, "end")))){
const err166 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err166];
}
else {
vErrors.push(err166);
}
errors++;
}
if((data48.start === undefined) || (!(func0.call(data48, "start")))){
const err167 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err167];
}
else {
vErrors.push(err167);
}
errors++;
}
for(const key15 of Object.keys(data48)){
if(!((key15 === "end") || (key15 === "start"))){
const err168 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key15},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err168];
}
else {
vErrors.push(err168);
}
errors++;
}
}
if(data48.end !== undefined && func0.call(data48, "end")){
let data49 = data48.end;
if(!(((typeof data49 == "number") && (!(data49 % 1) && !isNaN(data49))) && (isFinite(data49)))){
const err169 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err169];
}
else {
vErrors.push(err169);
}
errors++;
}
if((typeof data49 == "number") && (isFinite(data49))){
if(data49 < 0 || isNaN(data49)){
const err170 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err170];
}
else {
vErrors.push(err170);
}
errors++;
}
if(!(formats0.validate(data49))){
const err171 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err171];
}
else {
vErrors.push(err171);
}
errors++;
}
}
}
if(data48.start !== undefined && func0.call(data48, "start")){
let data50 = data48.start;
if(!(((typeof data50 == "number") && (!(data50 % 1) && !isNaN(data50))) && (isFinite(data50)))){
const err172 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err172];
}
else {
vErrors.push(err172);
}
errors++;
}
if((typeof data50 == "number") && (isFinite(data50))){
if(data50 < 0 || isNaN(data50)){
const err173 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err173];
}
else {
vErrors.push(err173);
}
errors++;
}
if(!(formats0.validate(data50))){
const err174 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err174];
}
else {
vErrors.push(err174);
}
errors++;
}
}
}
}
else {
const err175 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err175];
}
else {
vErrors.push(err175);
}
errors++;
}
}
if(data.target !== undefined && func0.call(data, "target")){
if(!(validate30(data.target, {instancePath:instancePath+"/target",parentData:data,parentDataProperty:"target",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate30.errors : vErrors.concat(validate30.errors);
errors = vErrors.length;
}
}
}
else {
const err176 = {instancePath,schemaPath:"#/oneOf/7/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err176];
}
else {
vErrors.push(err176);
}
errors++;
}
var _valid0 = _errs135 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 7];
}
else {
if(_valid0){
valid0 = true;
passing0 = 7;
if(props0 !== true){
props0 = true;
}
}
const _errs154 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err177 = {instancePath,schemaPath:"#/oneOf/8/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err177];
}
else {
vErrors.push(err177);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err178 = {instancePath,schemaPath:"#/oneOf/8/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err178];
}
else {
vErrors.push(err178);
}
errors++;
}
if((data.reference === undefined) || (!(func0.call(data, "reference")))){
const err179 = {instancePath,schemaPath:"#/oneOf/8/required",keyword:"required",params:{missingProperty: "reference"},message:"must have required property '"+"reference"+"'"};
if(vErrors === null){
vErrors = [err179];
}
else {
vErrors.push(err179);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err180 = {instancePath,schemaPath:"#/oneOf/8/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err180];
}
else {
vErrors.push(err180);
}
errors++;
}
for(const key16 of Object.keys(data)){
if(!((((key16 === "id") || (key16 === "kind")) || (key16 === "reference")) || (key16 === "span"))){
const err181 = {instancePath,schemaPath:"#/oneOf/8/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key16},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err181];
}
else {
vErrors.push(err181);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data52 = data.id;
if(typeof data52 === "string"){
if(!pattern4.test(data52)){
const err182 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err182];
}
else {
vErrors.push(err182);
}
errors++;
}
}
else {
const err183 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err183];
}
else {
vErrors.push(err183);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data53 = data.kind;
if(typeof data53 !== "string"){
const err184 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/8/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err184];
}
else {
vErrors.push(err184);
}
errors++;
}
if("dereference" !== data53){
const err185 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/8/properties/kind/const",keyword:"const",params:{allowedValue: "dereference"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err185];
}
else {
vErrors.push(err185);
}
errors++;
}
}
if(data.reference !== undefined && func0.call(data, "reference")){
if(!(validate30(data.reference, {instancePath:instancePath+"/reference",parentData:data,parentDataProperty:"reference",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate30.errors : vErrors.concat(validate30.errors);
errors = vErrors.length;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data55 = data.span;
if(data55 && typeof data55 == "object" && !Array.isArray(data55)){
if((data55.end === undefined) || (!(func0.call(data55, "end")))){
const err186 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err186];
}
else {
vErrors.push(err186);
}
errors++;
}
if((data55.start === undefined) || (!(func0.call(data55, "start")))){
const err187 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err187];
}
else {
vErrors.push(err187);
}
errors++;
}
for(const key17 of Object.keys(data55)){
if(!((key17 === "end") || (key17 === "start"))){
const err188 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key17},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err188];
}
else {
vErrors.push(err188);
}
errors++;
}
}
if(data55.end !== undefined && func0.call(data55, "end")){
let data56 = data55.end;
if(!(((typeof data56 == "number") && (!(data56 % 1) && !isNaN(data56))) && (isFinite(data56)))){
const err189 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err189];
}
else {
vErrors.push(err189);
}
errors++;
}
if((typeof data56 == "number") && (isFinite(data56))){
if(data56 < 0 || isNaN(data56)){
const err190 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err190];
}
else {
vErrors.push(err190);
}
errors++;
}
if(!(formats0.validate(data56))){
const err191 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err191];
}
else {
vErrors.push(err191);
}
errors++;
}
}
}
if(data55.start !== undefined && func0.call(data55, "start")){
let data57 = data55.start;
if(!(((typeof data57 == "number") && (!(data57 % 1) && !isNaN(data57))) && (isFinite(data57)))){
const err192 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err192];
}
else {
vErrors.push(err192);
}
errors++;
}
if((typeof data57 == "number") && (isFinite(data57))){
if(data57 < 0 || isNaN(data57)){
const err193 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err193];
}
else {
vErrors.push(err193);
}
errors++;
}
if(!(formats0.validate(data57))){
const err194 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err194];
}
else {
vErrors.push(err194);
}
errors++;
}
}
}
}
else {
const err195 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err195];
}
else {
vErrors.push(err195);
}
errors++;
}
}
}
else {
const err196 = {instancePath,schemaPath:"#/oneOf/8/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err196];
}
else {
vErrors.push(err196);
}
errors++;
}
var _valid0 = _errs154 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 8];
}
else {
if(_valid0){
valid0 = true;
passing0 = 8;
if(props0 !== true){
props0 = true;
}
}
const _errs171 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.argument === undefined) || (!(func0.call(data, "argument")))){
const err197 = {instancePath,schemaPath:"#/oneOf/9/required",keyword:"required",params:{missingProperty: "argument"},message:"must have required property '"+"argument"+"'"};
if(vErrors === null){
vErrors = [err197];
}
else {
vErrors.push(err197);
}
errors++;
}
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err198 = {instancePath,schemaPath:"#/oneOf/9/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err198];
}
else {
vErrors.push(err198);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err199 = {instancePath,schemaPath:"#/oneOf/9/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err199];
}
else {
vErrors.push(err199);
}
errors++;
}
if((data.receiver === undefined) || (!(func0.call(data, "receiver")))){
const err200 = {instancePath,schemaPath:"#/oneOf/9/required",keyword:"required",params:{missingProperty: "receiver"},message:"must have required property '"+"receiver"+"'"};
if(vErrors === null){
vErrors = [err200];
}
else {
vErrors.push(err200);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err201 = {instancePath,schemaPath:"#/oneOf/9/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err201];
}
else {
vErrors.push(err201);
}
errors++;
}
for(const key18 of Object.keys(data)){
if(!(((((key18 === "argument") || (key18 === "id")) || (key18 === "kind")) || (key18 === "receiver")) || (key18 === "span"))){
const err202 = {instancePath,schemaPath:"#/oneOf/9/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key18},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err202];
}
else {
vErrors.push(err202);
}
errors++;
}
}
if(data.argument !== undefined && func0.call(data, "argument")){
if(!(validate28(data.argument, {instancePath:instancePath+"/argument",parentData:data,parentDataProperty:"argument",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate28.errors : vErrors.concat(validate28.errors);
errors = vErrors.length;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data59 = data.id;
if(typeof data59 === "string"){
if(!pattern4.test(data59)){
const err203 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err203];
}
else {
vErrors.push(err203);
}
errors++;
}
}
else {
const err204 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err204];
}
else {
vErrors.push(err204);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data60 = data.kind;
if(typeof data60 !== "string"){
const err205 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/9/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err205];
}
else {
vErrors.push(err205);
}
errors++;
}
if("push_str" !== data60){
const err206 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/9/properties/kind/const",keyword:"const",params:{allowedValue: "push_str"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err206];
}
else {
vErrors.push(err206);
}
errors++;
}
}
if(data.receiver !== undefined && func0.call(data, "receiver")){
if(!(validate30(data.receiver, {instancePath:instancePath+"/receiver",parentData:data,parentDataProperty:"receiver",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate30.errors : vErrors.concat(validate30.errors);
errors = vErrors.length;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data62 = data.span;
if(data62 && typeof data62 == "object" && !Array.isArray(data62)){
if((data62.end === undefined) || (!(func0.call(data62, "end")))){
const err207 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err207];
}
else {
vErrors.push(err207);
}
errors++;
}
if((data62.start === undefined) || (!(func0.call(data62, "start")))){
const err208 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err208];
}
else {
vErrors.push(err208);
}
errors++;
}
for(const key19 of Object.keys(data62)){
if(!((key19 === "end") || (key19 === "start"))){
const err209 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key19},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err209];
}
else {
vErrors.push(err209);
}
errors++;
}
}
if(data62.end !== undefined && func0.call(data62, "end")){
let data63 = data62.end;
if(!(((typeof data63 == "number") && (!(data63 % 1) && !isNaN(data63))) && (isFinite(data63)))){
const err210 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err210];
}
else {
vErrors.push(err210);
}
errors++;
}
if((typeof data63 == "number") && (isFinite(data63))){
if(data63 < 0 || isNaN(data63)){
const err211 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err211];
}
else {
vErrors.push(err211);
}
errors++;
}
if(!(formats0.validate(data63))){
const err212 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err212];
}
else {
vErrors.push(err212);
}
errors++;
}
}
}
if(data62.start !== undefined && func0.call(data62, "start")){
let data64 = data62.start;
if(!(((typeof data64 == "number") && (!(data64 % 1) && !isNaN(data64))) && (isFinite(data64)))){
const err213 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err213];
}
else {
vErrors.push(err213);
}
errors++;
}
if((typeof data64 == "number") && (isFinite(data64))){
if(data64 < 0 || isNaN(data64)){
const err214 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err214];
}
else {
vErrors.push(err214);
}
errors++;
}
if(!(formats0.validate(data64))){
const err215 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err215];
}
else {
vErrors.push(err215);
}
errors++;
}
}
}
}
else {
const err216 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err216];
}
else {
vErrors.push(err216);
}
errors++;
}
}
}
else {
const err217 = {instancePath,schemaPath:"#/oneOf/9/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err217];
}
else {
vErrors.push(err217);
}
errors++;
}
var _valid0 = _errs171 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 9];
}
else {
if(_valid0){
valid0 = true;
passing0 = 9;
if(props0 !== true){
props0 = true;
}
}
}
}
}
}
}
}
}
}
}
if(!valid0){
const err218 = {instancePath,schemaPath:"#/oneOf",keyword:"oneOf",params:{passingSchemas: passing0},message:"must match exactly one schema in oneOf"};
if(vErrors === null){
vErrors = [err218];
}
else {
vErrors.push(err218);
}
errors++;
}
else {
errors = _errs0;
if(vErrors !== null){
if(_errs0){
vErrors.length = _errs0;
}
else {
vErrors = null;
}
}
}
validate27.errors = vErrors;
evaluated0.props = props0;
return errors === 0;
}
validate27.evaluated = {"dynamicProps":true,"dynamicItems":false};

const schema80 = {"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"span":{"$ref":"#/$defs/Span"},"type":{"$ref":"#/$defs/TypeName"}},"required":["id","span","type"],"type":"object"};

function validate37(data, {instancePath="", parentData, parentDataProperty, rootData=data, dynamicAnchors={}}={}){
let vErrors = null;
let errors = 0;
const evaluated0 = validate37.evaluated;
if(evaluated0.dynamicProps){
evaluated0.props = undefined;
}
if(evaluated0.dynamicItems){
evaluated0.items = undefined;
}
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err0 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err1 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
if((data.type === undefined) || (!(func0.call(data, "type")))){
const err2 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "type"},message:"must have required property '"+"type"+"'"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
for(const key0 of Object.keys(data)){
if(!(((key0 === "id") || (key0 === "span")) || (key0 === "type"))){
const err3 = {instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data0 = data.id;
if(typeof data0 === "string"){
if(!pattern4.test(data0)){
const err4 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
}
else {
const err5 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data1 = data.span;
if(data1 && typeof data1 == "object" && !Array.isArray(data1)){
if((data1.end === undefined) || (!(func0.call(data1, "end")))){
const err6 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
if((data1.start === undefined) || (!(func0.call(data1, "start")))){
const err7 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
for(const key1 of Object.keys(data1)){
if(!((key1 === "end") || (key1 === "start"))){
const err8 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
}
if(data1.end !== undefined && func0.call(data1, "end")){
let data2 = data1.end;
if(!(((typeof data2 == "number") && (!(data2 % 1) && !isNaN(data2))) && (isFinite(data2)))){
const err9 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
if((typeof data2 == "number") && (isFinite(data2))){
if(data2 < 0 || isNaN(data2)){
const err10 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
if(!(formats0.validate(data2))){
const err11 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
}
}
if(data1.start !== undefined && func0.call(data1, "start")){
let data3 = data1.start;
if(!(((typeof data3 == "number") && (!(data3 % 1) && !isNaN(data3))) && (isFinite(data3)))){
const err12 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
if((typeof data3 == "number") && (isFinite(data3))){
if(data3 < 0 || isNaN(data3)){
const err13 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
if(!(formats0.validate(data3))){
const err14 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
}
}
}
else {
const err15 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
}
if(data.type !== undefined && func0.call(data, "type")){
let data4 = data.type;
if(typeof data4 !== "string"){
const err16 = {instancePath:instancePath+"/type",schemaPath:"#/$defs/TypeName/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
if(!(((((((((data4 === "i32") || (data4 === "bool")) || (data4 === "String")) || (data4 === "&i32")) || (data4 === "&bool")) || (data4 === "&String")) || (data4 === "&mut i32")) || (data4 === "&mut bool")) || (data4 === "&mut String"))){
const err17 = {instancePath:instancePath+"/type",schemaPath:"#/$defs/TypeName/enum",keyword:"enum",params:{allowedValues: schema38.enum},message:"must be equal to one of the allowed values"};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
}
}
}
else {
const err18 = {instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err18];
}
else {
vErrors.push(err18);
}
errors++;
}
validate37.errors = vErrors;
return errors === 0;
}
validate37.evaluated = {"props":true,"dynamicProps":false,"dynamicItems":false};

const schema86 = {"oneOf":[{"additionalProperties":false,"properties":{"bindingId":{"anyOf":[{"$ref":"#/$defs/BindingId"},{"type":"null"}]},"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"binding","type":"string"},"name":{"type":"string"},"span":{"$ref":"#/$defs/Span"}},"required":["bindingId","id","kind","name","span"],"type":"object"},{"additionalProperties":false,"properties":{"id":{"$ref":"#/$defs/NodeId"},"kind":{"const":"dereference","type":"string"},"reference":{"$ref":"#/$defs/Identifier"},"span":{"$ref":"#/$defs/Span"}},"required":["id","kind","reference","span"],"type":"object"}]};

function validate39(data, {instancePath="", parentData, parentDataProperty, rootData=data, dynamicAnchors={}}={}){
let vErrors = null;
let errors = 0;
const evaluated0 = validate39.evaluated;
if(evaluated0.dynamicProps){
evaluated0.props = undefined;
}
if(evaluated0.dynamicItems){
evaluated0.items = undefined;
}
const _errs0 = errors;
let valid0 = false;
let passing0 = null;
const _errs1 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.bindingId === undefined) || (!(func0.call(data, "bindingId")))){
const err0 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "bindingId"},message:"must have required property '"+"bindingId"+"'"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err1 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err2 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
if((data.name === undefined) || (!(func0.call(data, "name")))){
const err3 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "name"},message:"must have required property '"+"name"+"'"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err4 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
for(const key0 of Object.keys(data)){
if(!(((((key0 === "bindingId") || (key0 === "id")) || (key0 === "kind")) || (key0 === "name")) || (key0 === "span"))){
const err5 = {instancePath,schemaPath:"#/oneOf/0/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
}
if(data.bindingId !== undefined && func0.call(data, "bindingId")){
let data0 = data.bindingId;
const _errs5 = errors;
let valid2 = false;
const _errs6 = errors;
if(typeof data0 === "string"){
if(!pattern5.test(data0)){
const err6 = {instancePath:instancePath+"/bindingId",schemaPath:"#/$defs/BindingId/pattern",keyword:"pattern",params:{pattern: "^binding:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^binding:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
}
else {
const err7 = {instancePath:instancePath+"/bindingId",schemaPath:"#/$defs/BindingId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
var _valid1 = _errs6 === errors;
valid2 = valid2 || _valid1;
const _errs9 = errors;
if(data0 !== null){
const err8 = {instancePath:instancePath+"/bindingId",schemaPath:"#/oneOf/0/properties/bindingId/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
var _valid1 = _errs9 === errors;
valid2 = valid2 || _valid1;
if(!valid2){
const err9 = {instancePath:instancePath+"/bindingId",schemaPath:"#/oneOf/0/properties/bindingId/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
else {
errors = _errs5;
if(vErrors !== null){
if(_errs5){
vErrors.length = _errs5;
}
else {
vErrors = null;
}
}
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data1 = data.id;
if(typeof data1 === "string"){
if(!pattern4.test(data1)){
const err10 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
}
else {
const err11 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data2 = data.kind;
if(typeof data2 !== "string"){
const err12 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/0/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
if("binding" !== data2){
const err13 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/0/properties/kind/const",keyword:"const",params:{allowedValue: "binding"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
}
if(data.name !== undefined && func0.call(data, "name")){
if(typeof data.name !== "string"){
const err14 = {instancePath:instancePath+"/name",schemaPath:"#/oneOf/0/properties/name/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data4 = data.span;
if(data4 && typeof data4 == "object" && !Array.isArray(data4)){
if((data4.end === undefined) || (!(func0.call(data4, "end")))){
const err15 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
if((data4.start === undefined) || (!(func0.call(data4, "start")))){
const err16 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
for(const key1 of Object.keys(data4)){
if(!((key1 === "end") || (key1 === "start"))){
const err17 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
}
}
if(data4.end !== undefined && func0.call(data4, "end")){
let data5 = data4.end;
if(!(((typeof data5 == "number") && (!(data5 % 1) && !isNaN(data5))) && (isFinite(data5)))){
const err18 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err18];
}
else {
vErrors.push(err18);
}
errors++;
}
if((typeof data5 == "number") && (isFinite(data5))){
if(data5 < 0 || isNaN(data5)){
const err19 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err19];
}
else {
vErrors.push(err19);
}
errors++;
}
if(!(formats0.validate(data5))){
const err20 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err20];
}
else {
vErrors.push(err20);
}
errors++;
}
}
}
if(data4.start !== undefined && func0.call(data4, "start")){
let data6 = data4.start;
if(!(((typeof data6 == "number") && (!(data6 % 1) && !isNaN(data6))) && (isFinite(data6)))){
const err21 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err21];
}
else {
vErrors.push(err21);
}
errors++;
}
if((typeof data6 == "number") && (isFinite(data6))){
if(data6 < 0 || isNaN(data6)){
const err22 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err22];
}
else {
vErrors.push(err22);
}
errors++;
}
if(!(formats0.validate(data6))){
const err23 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err23];
}
else {
vErrors.push(err23);
}
errors++;
}
}
}
}
else {
const err24 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err24];
}
else {
vErrors.push(err24);
}
errors++;
}
}
}
else {
const err25 = {instancePath,schemaPath:"#/oneOf/0/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err25];
}
else {
vErrors.push(err25);
}
errors++;
}
var _valid0 = _errs1 === errors;
if(_valid0){
valid0 = true;
passing0 = 0;
var props0 = true;
}
const _errs26 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err26 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err26];
}
else {
vErrors.push(err26);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err27 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err27];
}
else {
vErrors.push(err27);
}
errors++;
}
if((data.reference === undefined) || (!(func0.call(data, "reference")))){
const err28 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "reference"},message:"must have required property '"+"reference"+"'"};
if(vErrors === null){
vErrors = [err28];
}
else {
vErrors.push(err28);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err29 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err29];
}
else {
vErrors.push(err29);
}
errors++;
}
for(const key2 of Object.keys(data)){
if(!((((key2 === "id") || (key2 === "kind")) || (key2 === "reference")) || (key2 === "span"))){
const err30 = {instancePath,schemaPath:"#/oneOf/1/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key2},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err30];
}
else {
vErrors.push(err30);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data7 = data.id;
if(typeof data7 === "string"){
if(!pattern4.test(data7)){
const err31 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err31];
}
else {
vErrors.push(err31);
}
errors++;
}
}
else {
const err32 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err32];
}
else {
vErrors.push(err32);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data8 = data.kind;
if(typeof data8 !== "string"){
const err33 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/1/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err33];
}
else {
vErrors.push(err33);
}
errors++;
}
if("dereference" !== data8){
const err34 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/1/properties/kind/const",keyword:"const",params:{allowedValue: "dereference"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err34];
}
else {
vErrors.push(err34);
}
errors++;
}
}
if(data.reference !== undefined && func0.call(data, "reference")){
if(!(validate30(data.reference, {instancePath:instancePath+"/reference",parentData:data,parentDataProperty:"reference",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate30.errors : vErrors.concat(validate30.errors);
errors = vErrors.length;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data10 = data.span;
if(data10 && typeof data10 == "object" && !Array.isArray(data10)){
if((data10.end === undefined) || (!(func0.call(data10, "end")))){
const err35 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err35];
}
else {
vErrors.push(err35);
}
errors++;
}
if((data10.start === undefined) || (!(func0.call(data10, "start")))){
const err36 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err36];
}
else {
vErrors.push(err36);
}
errors++;
}
for(const key3 of Object.keys(data10)){
if(!((key3 === "end") || (key3 === "start"))){
const err37 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key3},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err37];
}
else {
vErrors.push(err37);
}
errors++;
}
}
if(data10.end !== undefined && func0.call(data10, "end")){
let data11 = data10.end;
if(!(((typeof data11 == "number") && (!(data11 % 1) && !isNaN(data11))) && (isFinite(data11)))){
const err38 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err38];
}
else {
vErrors.push(err38);
}
errors++;
}
if((typeof data11 == "number") && (isFinite(data11))){
if(data11 < 0 || isNaN(data11)){
const err39 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err39];
}
else {
vErrors.push(err39);
}
errors++;
}
if(!(formats0.validate(data11))){
const err40 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err40];
}
else {
vErrors.push(err40);
}
errors++;
}
}
}
if(data10.start !== undefined && func0.call(data10, "start")){
let data12 = data10.start;
if(!(((typeof data12 == "number") && (!(data12 % 1) && !isNaN(data12))) && (isFinite(data12)))){
const err41 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err41];
}
else {
vErrors.push(err41);
}
errors++;
}
if((typeof data12 == "number") && (isFinite(data12))){
if(data12 < 0 || isNaN(data12)){
const err42 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err42];
}
else {
vErrors.push(err42);
}
errors++;
}
if(!(formats0.validate(data12))){
const err43 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err43];
}
else {
vErrors.push(err43);
}
errors++;
}
}
}
}
else {
const err44 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err44];
}
else {
vErrors.push(err44);
}
errors++;
}
}
}
else {
const err45 = {instancePath,schemaPath:"#/oneOf/1/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err45];
}
else {
vErrors.push(err45);
}
errors++;
}
var _valid0 = _errs26 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 1];
}
else {
if(_valid0){
valid0 = true;
passing0 = 1;
if(props0 !== true){
props0 = true;
}
}
}
if(!valid0){
const err46 = {instancePath,schemaPath:"#/oneOf",keyword:"oneOf",params:{passingSchemas: passing0},message:"must match exactly one schema in oneOf"};
if(vErrors === null){
vErrors = [err46];
}
else {
vErrors.push(err46);
}
errors++;
}
else {
errors = _errs0;
if(vErrors !== null){
if(_errs0){
vErrors.length = _errs0;
}
else {
vErrors = null;
}
}
}
validate39.errors = vErrors;
evaluated0.props = props0;
return errors === 0;
}
validate39.evaluated = {"dynamicProps":true,"dynamicItems":false};

const wrapper2 = {validate: validate26};

function validate26(data, {instancePath="", parentData, parentDataProperty, rootData=data, dynamicAnchors={}}={}){
let vErrors = null;
let errors = 0;
const evaluated0 = validate26.evaluated;
if(evaluated0.dynamicProps){
evaluated0.props = undefined;
}
if(evaluated0.dynamicItems){
evaluated0.items = undefined;
}
const _errs0 = errors;
let valid0 = false;
let passing0 = null;
const _errs1 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.bindingId === undefined) || (!(func0.call(data, "bindingId")))){
const err0 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "bindingId"},message:"must have required property '"+"bindingId"+"'"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err1 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
if((data.initializer === undefined) || (!(func0.call(data, "initializer")))){
const err2 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "initializer"},message:"must have required property '"+"initializer"+"'"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err3 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
if((data.mutable === undefined) || (!(func0.call(data, "mutable")))){
const err4 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "mutable"},message:"must have required property '"+"mutable"+"'"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
if((data.name === undefined) || (!(func0.call(data, "name")))){
const err5 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "name"},message:"must have required property '"+"name"+"'"};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
if((data.nameSpan === undefined) || (!(func0.call(data, "nameSpan")))){
const err6 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "nameSpan"},message:"must have required property '"+"nameSpan"+"'"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err7 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
if((data.typeAnnotation === undefined) || (!(func0.call(data, "typeAnnotation")))){
const err8 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "typeAnnotation"},message:"must have required property '"+"typeAnnotation"+"'"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
for(const key0 of Object.keys(data)){
if(!(func0.call(schema45.oneOf[0].properties, key0))){
const err9 = {instancePath,schemaPath:"#/oneOf/0/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
}
if(data.bindingId !== undefined && func0.call(data, "bindingId")){
let data0 = data.bindingId;
if(typeof data0 === "string"){
if(!pattern5.test(data0)){
const err10 = {instancePath:instancePath+"/bindingId",schemaPath:"#/$defs/BindingId/pattern",keyword:"pattern",params:{pattern: "^binding:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^binding:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
}
else {
const err11 = {instancePath:instancePath+"/bindingId",schemaPath:"#/$defs/BindingId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data1 = data.id;
if(typeof data1 === "string"){
if(!pattern4.test(data1)){
const err12 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
}
else {
const err13 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
}
if(data.initializer !== undefined && func0.call(data, "initializer")){
if(!(validate27(data.initializer, {instancePath:instancePath+"/initializer",parentData:data,parentDataProperty:"initializer",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate27.errors : vErrors.concat(validate27.errors);
errors = vErrors.length;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data3 = data.kind;
if(typeof data3 !== "string"){
const err14 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/0/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
if("let" !== data3){
const err15 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/0/properties/kind/const",keyword:"const",params:{allowedValue: "let"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
}
if(data.mutable !== undefined && func0.call(data, "mutable")){
if(typeof data.mutable !== "boolean"){
const err16 = {instancePath:instancePath+"/mutable",schemaPath:"#/oneOf/0/properties/mutable/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
}
if(data.name !== undefined && func0.call(data, "name")){
if(typeof data.name !== "string"){
const err17 = {instancePath:instancePath+"/name",schemaPath:"#/oneOf/0/properties/name/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
}
}
if(data.nameSpan !== undefined && func0.call(data, "nameSpan")){
let data6 = data.nameSpan;
if(data6 && typeof data6 == "object" && !Array.isArray(data6)){
if((data6.end === undefined) || (!(func0.call(data6, "end")))){
const err18 = {instancePath:instancePath+"/nameSpan",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err18];
}
else {
vErrors.push(err18);
}
errors++;
}
if((data6.start === undefined) || (!(func0.call(data6, "start")))){
const err19 = {instancePath:instancePath+"/nameSpan",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err19];
}
else {
vErrors.push(err19);
}
errors++;
}
for(const key1 of Object.keys(data6)){
if(!((key1 === "end") || (key1 === "start"))){
const err20 = {instancePath:instancePath+"/nameSpan",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err20];
}
else {
vErrors.push(err20);
}
errors++;
}
}
if(data6.end !== undefined && func0.call(data6, "end")){
let data7 = data6.end;
if(!(((typeof data7 == "number") && (!(data7 % 1) && !isNaN(data7))) && (isFinite(data7)))){
const err21 = {instancePath:instancePath+"/nameSpan/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err21];
}
else {
vErrors.push(err21);
}
errors++;
}
if((typeof data7 == "number") && (isFinite(data7))){
if(data7 < 0 || isNaN(data7)){
const err22 = {instancePath:instancePath+"/nameSpan/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err22];
}
else {
vErrors.push(err22);
}
errors++;
}
if(!(formats0.validate(data7))){
const err23 = {instancePath:instancePath+"/nameSpan/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err23];
}
else {
vErrors.push(err23);
}
errors++;
}
}
}
if(data6.start !== undefined && func0.call(data6, "start")){
let data8 = data6.start;
if(!(((typeof data8 == "number") && (!(data8 % 1) && !isNaN(data8))) && (isFinite(data8)))){
const err24 = {instancePath:instancePath+"/nameSpan/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err24];
}
else {
vErrors.push(err24);
}
errors++;
}
if((typeof data8 == "number") && (isFinite(data8))){
if(data8 < 0 || isNaN(data8)){
const err25 = {instancePath:instancePath+"/nameSpan/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err25];
}
else {
vErrors.push(err25);
}
errors++;
}
if(!(formats0.validate(data8))){
const err26 = {instancePath:instancePath+"/nameSpan/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err26];
}
else {
vErrors.push(err26);
}
errors++;
}
}
}
}
else {
const err27 = {instancePath:instancePath+"/nameSpan",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err27];
}
else {
vErrors.push(err27);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data9 = data.span;
if(data9 && typeof data9 == "object" && !Array.isArray(data9)){
if((data9.end === undefined) || (!(func0.call(data9, "end")))){
const err28 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err28];
}
else {
vErrors.push(err28);
}
errors++;
}
if((data9.start === undefined) || (!(func0.call(data9, "start")))){
const err29 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err29];
}
else {
vErrors.push(err29);
}
errors++;
}
for(const key2 of Object.keys(data9)){
if(!((key2 === "end") || (key2 === "start"))){
const err30 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key2},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err30];
}
else {
vErrors.push(err30);
}
errors++;
}
}
if(data9.end !== undefined && func0.call(data9, "end")){
let data10 = data9.end;
if(!(((typeof data10 == "number") && (!(data10 % 1) && !isNaN(data10))) && (isFinite(data10)))){
const err31 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err31];
}
else {
vErrors.push(err31);
}
errors++;
}
if((typeof data10 == "number") && (isFinite(data10))){
if(data10 < 0 || isNaN(data10)){
const err32 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err32];
}
else {
vErrors.push(err32);
}
errors++;
}
if(!(formats0.validate(data10))){
const err33 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err33];
}
else {
vErrors.push(err33);
}
errors++;
}
}
}
if(data9.start !== undefined && func0.call(data9, "start")){
let data11 = data9.start;
if(!(((typeof data11 == "number") && (!(data11 % 1) && !isNaN(data11))) && (isFinite(data11)))){
const err34 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err34];
}
else {
vErrors.push(err34);
}
errors++;
}
if((typeof data11 == "number") && (isFinite(data11))){
if(data11 < 0 || isNaN(data11)){
const err35 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err35];
}
else {
vErrors.push(err35);
}
errors++;
}
if(!(formats0.validate(data11))){
const err36 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err36];
}
else {
vErrors.push(err36);
}
errors++;
}
}
}
}
else {
const err37 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err37];
}
else {
vErrors.push(err37);
}
errors++;
}
}
if(data.typeAnnotation !== undefined && func0.call(data, "typeAnnotation")){
let data12 = data.typeAnnotation;
const _errs34 = errors;
let valid8 = false;
const _errs35 = errors;
if(!(validate37(data12, {instancePath:instancePath+"/typeAnnotation",parentData:data,parentDataProperty:"typeAnnotation",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate37.errors : vErrors.concat(validate37.errors);
errors = vErrors.length;
}
var _valid1 = _errs35 === errors;
valid8 = valid8 || _valid1;
const _errs36 = errors;
if(data12 !== null){
const err38 = {instancePath:instancePath+"/typeAnnotation",schemaPath:"#/oneOf/0/properties/typeAnnotation/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err38];
}
else {
vErrors.push(err38);
}
errors++;
}
var _valid1 = _errs36 === errors;
valid8 = valid8 || _valid1;
if(!valid8){
const err39 = {instancePath:instancePath+"/typeAnnotation",schemaPath:"#/oneOf/0/properties/typeAnnotation/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err39];
}
else {
vErrors.push(err39);
}
errors++;
}
else {
errors = _errs34;
if(vErrors !== null){
if(_errs34){
vErrors.length = _errs34;
}
else {
vErrors = null;
}
}
}
}
}
else {
const err40 = {instancePath,schemaPath:"#/oneOf/0/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err40];
}
else {
vErrors.push(err40);
}
errors++;
}
var _valid0 = _errs1 === errors;
if(_valid0){
valid0 = true;
passing0 = 0;
var props2 = true;
}
const _errs38 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err41 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err41];
}
else {
vErrors.push(err41);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err42 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err42];
}
else {
vErrors.push(err42);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err43 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err43];
}
else {
vErrors.push(err43);
}
errors++;
}
if((data.target === undefined) || (!(func0.call(data, "target")))){
const err44 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "target"},message:"must have required property '"+"target"+"'"};
if(vErrors === null){
vErrors = [err44];
}
else {
vErrors.push(err44);
}
errors++;
}
if((data.value === undefined) || (!(func0.call(data, "value")))){
const err45 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "value"},message:"must have required property '"+"value"+"'"};
if(vErrors === null){
vErrors = [err45];
}
else {
vErrors.push(err45);
}
errors++;
}
for(const key3 of Object.keys(data)){
if(!(((((key3 === "id") || (key3 === "kind")) || (key3 === "span")) || (key3 === "target")) || (key3 === "value"))){
const err46 = {instancePath,schemaPath:"#/oneOf/1/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key3},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err46];
}
else {
vErrors.push(err46);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data13 = data.id;
if(typeof data13 === "string"){
if(!pattern4.test(data13)){
const err47 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err47];
}
else {
vErrors.push(err47);
}
errors++;
}
}
else {
const err48 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err48];
}
else {
vErrors.push(err48);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data14 = data.kind;
if(typeof data14 !== "string"){
const err49 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/1/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err49];
}
else {
vErrors.push(err49);
}
errors++;
}
if("assign" !== data14){
const err50 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/1/properties/kind/const",keyword:"const",params:{allowedValue: "assign"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err50];
}
else {
vErrors.push(err50);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data15 = data.span;
if(data15 && typeof data15 == "object" && !Array.isArray(data15)){
if((data15.end === undefined) || (!(func0.call(data15, "end")))){
const err51 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err51];
}
else {
vErrors.push(err51);
}
errors++;
}
if((data15.start === undefined) || (!(func0.call(data15, "start")))){
const err52 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err52];
}
else {
vErrors.push(err52);
}
errors++;
}
for(const key4 of Object.keys(data15)){
if(!((key4 === "end") || (key4 === "start"))){
const err53 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key4},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err53];
}
else {
vErrors.push(err53);
}
errors++;
}
}
if(data15.end !== undefined && func0.call(data15, "end")){
let data16 = data15.end;
if(!(((typeof data16 == "number") && (!(data16 % 1) && !isNaN(data16))) && (isFinite(data16)))){
const err54 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err54];
}
else {
vErrors.push(err54);
}
errors++;
}
if((typeof data16 == "number") && (isFinite(data16))){
if(data16 < 0 || isNaN(data16)){
const err55 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err55];
}
else {
vErrors.push(err55);
}
errors++;
}
if(!(formats0.validate(data16))){
const err56 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err56];
}
else {
vErrors.push(err56);
}
errors++;
}
}
}
if(data15.start !== undefined && func0.call(data15, "start")){
let data17 = data15.start;
if(!(((typeof data17 == "number") && (!(data17 % 1) && !isNaN(data17))) && (isFinite(data17)))){
const err57 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err57];
}
else {
vErrors.push(err57);
}
errors++;
}
if((typeof data17 == "number") && (isFinite(data17))){
if(data17 < 0 || isNaN(data17)){
const err58 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err58];
}
else {
vErrors.push(err58);
}
errors++;
}
if(!(formats0.validate(data17))){
const err59 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err59];
}
else {
vErrors.push(err59);
}
errors++;
}
}
}
}
else {
const err60 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err60];
}
else {
vErrors.push(err60);
}
errors++;
}
}
if(data.target !== undefined && func0.call(data, "target")){
if(!(validate39(data.target, {instancePath:instancePath+"/target",parentData:data,parentDataProperty:"target",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate39.errors : vErrors.concat(validate39.errors);
errors = vErrors.length;
}
}
if(data.value !== undefined && func0.call(data, "value")){
if(!(validate27(data.value, {instancePath:instancePath+"/value",parentData:data,parentDataProperty:"value",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate27.errors : vErrors.concat(validate27.errors);
errors = vErrors.length;
}
}
}
else {
const err61 = {instancePath,schemaPath:"#/oneOf/1/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err61];
}
else {
vErrors.push(err61);
}
errors++;
}
var _valid0 = _errs38 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 1];
}
else {
if(_valid0){
valid0 = true;
passing0 = 1;
if(props2 !== true){
props2 = true;
}
}
const _errs56 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err62 = {instancePath,schemaPath:"#/oneOf/2/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err62];
}
else {
vErrors.push(err62);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err63 = {instancePath,schemaPath:"#/oneOf/2/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err63];
}
else {
vErrors.push(err63);
}
errors++;
}
if((data.scopeId === undefined) || (!(func0.call(data, "scopeId")))){
const err64 = {instancePath,schemaPath:"#/oneOf/2/required",keyword:"required",params:{missingProperty: "scopeId"},message:"must have required property '"+"scopeId"+"'"};
if(vErrors === null){
vErrors = [err64];
}
else {
vErrors.push(err64);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err65 = {instancePath,schemaPath:"#/oneOf/2/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err65];
}
else {
vErrors.push(err65);
}
errors++;
}
if((data.statements === undefined) || (!(func0.call(data, "statements")))){
const err66 = {instancePath,schemaPath:"#/oneOf/2/required",keyword:"required",params:{missingProperty: "statements"},message:"must have required property '"+"statements"+"'"};
if(vErrors === null){
vErrors = [err66];
}
else {
vErrors.push(err66);
}
errors++;
}
for(const key5 of Object.keys(data)){
if(!(((((key5 === "id") || (key5 === "kind")) || (key5 === "scopeId")) || (key5 === "span")) || (key5 === "statements"))){
const err67 = {instancePath,schemaPath:"#/oneOf/2/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key5},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err67];
}
else {
vErrors.push(err67);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data20 = data.id;
if(typeof data20 === "string"){
if(!pattern4.test(data20)){
const err68 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err68];
}
else {
vErrors.push(err68);
}
errors++;
}
}
else {
const err69 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err69];
}
else {
vErrors.push(err69);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data21 = data.kind;
if(typeof data21 !== "string"){
const err70 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/2/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err70];
}
else {
vErrors.push(err70);
}
errors++;
}
if("block" !== data21){
const err71 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/2/properties/kind/const",keyword:"const",params:{allowedValue: "block"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err71];
}
else {
vErrors.push(err71);
}
errors++;
}
}
if(data.scopeId !== undefined && func0.call(data, "scopeId")){
let data22 = data.scopeId;
if(typeof data22 === "string"){
if(!pattern6.test(data22)){
const err72 = {instancePath:instancePath+"/scopeId",schemaPath:"#/$defs/ScopeId/pattern",keyword:"pattern",params:{pattern: "^scope:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^scope:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err72];
}
else {
vErrors.push(err72);
}
errors++;
}
}
else {
const err73 = {instancePath:instancePath+"/scopeId",schemaPath:"#/$defs/ScopeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err73];
}
else {
vErrors.push(err73);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data23 = data.span;
if(data23 && typeof data23 == "object" && !Array.isArray(data23)){
if((data23.end === undefined) || (!(func0.call(data23, "end")))){
const err74 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err74];
}
else {
vErrors.push(err74);
}
errors++;
}
if((data23.start === undefined) || (!(func0.call(data23, "start")))){
const err75 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err75];
}
else {
vErrors.push(err75);
}
errors++;
}
for(const key6 of Object.keys(data23)){
if(!((key6 === "end") || (key6 === "start"))){
const err76 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key6},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err76];
}
else {
vErrors.push(err76);
}
errors++;
}
}
if(data23.end !== undefined && func0.call(data23, "end")){
let data24 = data23.end;
if(!(((typeof data24 == "number") && (!(data24 % 1) && !isNaN(data24))) && (isFinite(data24)))){
const err77 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err77];
}
else {
vErrors.push(err77);
}
errors++;
}
if((typeof data24 == "number") && (isFinite(data24))){
if(data24 < 0 || isNaN(data24)){
const err78 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err78];
}
else {
vErrors.push(err78);
}
errors++;
}
if(!(formats0.validate(data24))){
const err79 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err79];
}
else {
vErrors.push(err79);
}
errors++;
}
}
}
if(data23.start !== undefined && func0.call(data23, "start")){
let data25 = data23.start;
if(!(((typeof data25 == "number") && (!(data25 % 1) && !isNaN(data25))) && (isFinite(data25)))){
const err80 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err80];
}
else {
vErrors.push(err80);
}
errors++;
}
if((typeof data25 == "number") && (isFinite(data25))){
if(data25 < 0 || isNaN(data25)){
const err81 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err81];
}
else {
vErrors.push(err81);
}
errors++;
}
if(!(formats0.validate(data25))){
const err82 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err82];
}
else {
vErrors.push(err82);
}
errors++;
}
}
}
}
else {
const err83 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err83];
}
else {
vErrors.push(err83);
}
errors++;
}
}
if(data.statements !== undefined && func0.call(data, "statements")){
let data26 = data.statements;
if(Array.isArray(data26)){
const len0 = data26.length;
for(let i0=0; i0<len0; i0++){
if(!(wrapper2.validate(data26[i0], {instancePath:instancePath+"/statements/" + i0,parentData:data26,parentDataProperty:i0,rootData,dynamicAnchors}))){
vErrors = vErrors === null ? wrapper2.validate.errors : vErrors.concat(wrapper2.validate.errors);
errors = vErrors.length;
}
}
}
else {
const err84 = {instancePath:instancePath+"/statements",schemaPath:"#/oneOf/2/properties/statements/type",keyword:"type",params:{type: "array"},message:"must be array"};
if(vErrors === null){
vErrors = [err84];
}
else {
vErrors.push(err84);
}
errors++;
}
}
}
else {
const err85 = {instancePath,schemaPath:"#/oneOf/2/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err85];
}
else {
vErrors.push(err85);
}
errors++;
}
var _valid0 = _errs56 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 2];
}
else {
if(_valid0){
valid0 = true;
passing0 = 2;
if(props2 !== true){
props2 = true;
}
}
const _errs78 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.argument === undefined) || (!(func0.call(data, "argument")))){
const err86 = {instancePath,schemaPath:"#/oneOf/3/required",keyword:"required",params:{missingProperty: "argument"},message:"must have required property '"+"argument"+"'"};
if(vErrors === null){
vErrors = [err86];
}
else {
vErrors.push(err86);
}
errors++;
}
if((data.format === undefined) || (!(func0.call(data, "format")))){
const err87 = {instancePath,schemaPath:"#/oneOf/3/required",keyword:"required",params:{missingProperty: "format"},message:"must have required property '"+"format"+"'"};
if(vErrors === null){
vErrors = [err87];
}
else {
vErrors.push(err87);
}
errors++;
}
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err88 = {instancePath,schemaPath:"#/oneOf/3/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err88];
}
else {
vErrors.push(err88);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err89 = {instancePath,schemaPath:"#/oneOf/3/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err89];
}
else {
vErrors.push(err89);
}
errors++;
}
if((data.pieces === undefined) || (!(func0.call(data, "pieces")))){
const err90 = {instancePath,schemaPath:"#/oneOf/3/required",keyword:"required",params:{missingProperty: "pieces"},message:"must have required property '"+"pieces"+"'"};
if(vErrors === null){
vErrors = [err90];
}
else {
vErrors.push(err90);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err91 = {instancePath,schemaPath:"#/oneOf/3/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err91];
}
else {
vErrors.push(err91);
}
errors++;
}
for(const key7 of Object.keys(data)){
if(!((((((key7 === "argument") || (key7 === "format")) || (key7 === "id")) || (key7 === "kind")) || (key7 === "pieces")) || (key7 === "span"))){
const err92 = {instancePath,schemaPath:"#/oneOf/3/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key7},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err92];
}
else {
vErrors.push(err92);
}
errors++;
}
}
if(data.argument !== undefined && func0.call(data, "argument")){
let data28 = data.argument;
const _errs82 = errors;
let valid21 = false;
const _errs83 = errors;
if(!(validate27(data28, {instancePath:instancePath+"/argument",parentData:data,parentDataProperty:"argument",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate27.errors : vErrors.concat(validate27.errors);
errors = vErrors.length;
}
var _valid2 = _errs83 === errors;
valid21 = valid21 || _valid2;
const _errs84 = errors;
if(data28 !== null){
const err93 = {instancePath:instancePath+"/argument",schemaPath:"#/oneOf/3/properties/argument/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err93];
}
else {
vErrors.push(err93);
}
errors++;
}
var _valid2 = _errs84 === errors;
valid21 = valid21 || _valid2;
if(!valid21){
const err94 = {instancePath:instancePath+"/argument",schemaPath:"#/oneOf/3/properties/argument/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err94];
}
else {
vErrors.push(err94);
}
errors++;
}
else {
errors = _errs82;
if(vErrors !== null){
if(_errs82){
vErrors.length = _errs82;
}
else {
vErrors = null;
}
}
}
}
if(data.format !== undefined && func0.call(data, "format")){
if(!(validate28(data.format, {instancePath:instancePath+"/format",parentData:data,parentDataProperty:"format",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate28.errors : vErrors.concat(validate28.errors);
errors = vErrors.length;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data30 = data.id;
if(typeof data30 === "string"){
if(!pattern4.test(data30)){
const err95 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err95];
}
else {
vErrors.push(err95);
}
errors++;
}
}
else {
const err96 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err96];
}
else {
vErrors.push(err96);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data31 = data.kind;
if(typeof data31 !== "string"){
const err97 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/3/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err97];
}
else {
vErrors.push(err97);
}
errors++;
}
if("print" !== data31){
const err98 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/3/properties/kind/const",keyword:"const",params:{allowedValue: "print"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err98];
}
else {
vErrors.push(err98);
}
errors++;
}
}
if(data.pieces !== undefined && func0.call(data, "pieces")){
let data32 = data.pieces;
if(Array.isArray(data32)){
const len1 = data32.length;
for(let i1=0; i1<len1; i1++){
let data33 = data32[i1];
const _errs96 = errors;
let valid26 = false;
let passing1 = null;
const _errs97 = errors;
if(data33 && typeof data33 == "object" && !Array.isArray(data33)){
if((data33.kind === undefined) || (!(func0.call(data33, "kind")))){
const err99 = {instancePath:instancePath+"/pieces/" + i1,schemaPath:"#/$defs/PrintPiece/oneOf/0/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err99];
}
else {
vErrors.push(err99);
}
errors++;
}
if((data33.value === undefined) || (!(func0.call(data33, "value")))){
const err100 = {instancePath:instancePath+"/pieces/" + i1,schemaPath:"#/$defs/PrintPiece/oneOf/0/required",keyword:"required",params:{missingProperty: "value"},message:"must have required property '"+"value"+"'"};
if(vErrors === null){
vErrors = [err100];
}
else {
vErrors.push(err100);
}
errors++;
}
for(const key8 of Object.keys(data33)){
if(!((key8 === "kind") || (key8 === "value"))){
const err101 = {instancePath:instancePath+"/pieces/" + i1,schemaPath:"#/$defs/PrintPiece/oneOf/0/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key8},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err101];
}
else {
vErrors.push(err101);
}
errors++;
}
}
if(data33.kind !== undefined && func0.call(data33, "kind")){
let data34 = data33.kind;
if(typeof data34 !== "string"){
const err102 = {instancePath:instancePath+"/pieces/" + i1+"/kind",schemaPath:"#/$defs/PrintPiece/oneOf/0/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err102];
}
else {
vErrors.push(err102);
}
errors++;
}
if("text" !== data34){
const err103 = {instancePath:instancePath+"/pieces/" + i1+"/kind",schemaPath:"#/$defs/PrintPiece/oneOf/0/properties/kind/const",keyword:"const",params:{allowedValue: "text"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err103];
}
else {
vErrors.push(err103);
}
errors++;
}
}
if(data33.value !== undefined && func0.call(data33, "value")){
if(typeof data33.value !== "string"){
const err104 = {instancePath:instancePath+"/pieces/" + i1+"/value",schemaPath:"#/$defs/PrintPiece/oneOf/0/properties/value/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err104];
}
else {
vErrors.push(err104);
}
errors++;
}
}
}
else {
const err105 = {instancePath:instancePath+"/pieces/" + i1,schemaPath:"#/$defs/PrintPiece/oneOf/0/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err105];
}
else {
vErrors.push(err105);
}
errors++;
}
var _valid3 = _errs97 === errors;
if(_valid3){
valid26 = true;
passing1 = 0;
var props7 = true;
}
const _errs104 = errors;
if(data33 && typeof data33 == "object" && !Array.isArray(data33)){
if((data33.kind === undefined) || (!(func0.call(data33, "kind")))){
const err106 = {instancePath:instancePath+"/pieces/" + i1,schemaPath:"#/$defs/PrintPiece/oneOf/1/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err106];
}
else {
vErrors.push(err106);
}
errors++;
}
for(const key9 of Object.keys(data33)){
if(!(key9 === "kind")){
const err107 = {instancePath:instancePath+"/pieces/" + i1,schemaPath:"#/$defs/PrintPiece/oneOf/1/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key9},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err107];
}
else {
vErrors.push(err107);
}
errors++;
}
}
if(data33.kind !== undefined && func0.call(data33, "kind")){
let data36 = data33.kind;
if(typeof data36 !== "string"){
const err108 = {instancePath:instancePath+"/pieces/" + i1+"/kind",schemaPath:"#/$defs/PrintPiece/oneOf/1/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err108];
}
else {
vErrors.push(err108);
}
errors++;
}
if("argument" !== data36){
const err109 = {instancePath:instancePath+"/pieces/" + i1+"/kind",schemaPath:"#/$defs/PrintPiece/oneOf/1/properties/kind/const",keyword:"const",params:{allowedValue: "argument"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err109];
}
else {
vErrors.push(err109);
}
errors++;
}
}
}
else {
const err110 = {instancePath:instancePath+"/pieces/" + i1,schemaPath:"#/$defs/PrintPiece/oneOf/1/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err110];
}
else {
vErrors.push(err110);
}
errors++;
}
var _valid3 = _errs104 === errors;
if(_valid3 && valid26){
valid26 = false;
passing1 = [passing1, 1];
}
else {
if(_valid3){
valid26 = true;
passing1 = 1;
if(props7 !== true){
props7 = true;
}
}
}
if(!valid26){
const err111 = {instancePath:instancePath+"/pieces/" + i1,schemaPath:"#/$defs/PrintPiece/oneOf",keyword:"oneOf",params:{passingSchemas: passing1},message:"must match exactly one schema in oneOf"};
if(vErrors === null){
vErrors = [err111];
}
else {
vErrors.push(err111);
}
errors++;
}
else {
errors = _errs96;
if(vErrors !== null){
if(_errs96){
vErrors.length = _errs96;
}
else {
vErrors = null;
}
}
}
}
}
else {
const err112 = {instancePath:instancePath+"/pieces",schemaPath:"#/oneOf/3/properties/pieces/type",keyword:"type",params:{type: "array"},message:"must be array"};
if(vErrors === null){
vErrors = [err112];
}
else {
vErrors.push(err112);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data37 = data.span;
if(data37 && typeof data37 == "object" && !Array.isArray(data37)){
if((data37.end === undefined) || (!(func0.call(data37, "end")))){
const err113 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err113];
}
else {
vErrors.push(err113);
}
errors++;
}
if((data37.start === undefined) || (!(func0.call(data37, "start")))){
const err114 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err114];
}
else {
vErrors.push(err114);
}
errors++;
}
for(const key10 of Object.keys(data37)){
if(!((key10 === "end") || (key10 === "start"))){
const err115 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key10},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err115];
}
else {
vErrors.push(err115);
}
errors++;
}
}
if(data37.end !== undefined && func0.call(data37, "end")){
let data38 = data37.end;
if(!(((typeof data38 == "number") && (!(data38 % 1) && !isNaN(data38))) && (isFinite(data38)))){
const err116 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err116];
}
else {
vErrors.push(err116);
}
errors++;
}
if((typeof data38 == "number") && (isFinite(data38))){
if(data38 < 0 || isNaN(data38)){
const err117 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err117];
}
else {
vErrors.push(err117);
}
errors++;
}
if(!(formats0.validate(data38))){
const err118 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err118];
}
else {
vErrors.push(err118);
}
errors++;
}
}
}
if(data37.start !== undefined && func0.call(data37, "start")){
let data39 = data37.start;
if(!(((typeof data39 == "number") && (!(data39 % 1) && !isNaN(data39))) && (isFinite(data39)))){
const err119 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err119];
}
else {
vErrors.push(err119);
}
errors++;
}
if((typeof data39 == "number") && (isFinite(data39))){
if(data39 < 0 || isNaN(data39)){
const err120 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err120];
}
else {
vErrors.push(err120);
}
errors++;
}
if(!(formats0.validate(data39))){
const err121 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err121];
}
else {
vErrors.push(err121);
}
errors++;
}
}
}
}
else {
const err122 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err122];
}
else {
vErrors.push(err122);
}
errors++;
}
}
}
else {
const err123 = {instancePath,schemaPath:"#/oneOf/3/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err123];
}
else {
vErrors.push(err123);
}
errors++;
}
var _valid0 = _errs78 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 3];
}
else {
if(_valid0){
valid0 = true;
passing0 = 3;
if(props2 !== true){
props2 = true;
}
}
const _errs117 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.expression === undefined) || (!(func0.call(data, "expression")))){
const err124 = {instancePath,schemaPath:"#/oneOf/4/required",keyword:"required",params:{missingProperty: "expression"},message:"must have required property '"+"expression"+"'"};
if(vErrors === null){
vErrors = [err124];
}
else {
vErrors.push(err124);
}
errors++;
}
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err125 = {instancePath,schemaPath:"#/oneOf/4/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err125];
}
else {
vErrors.push(err125);
}
errors++;
}
if((data.kind === undefined) || (!(func0.call(data, "kind")))){
const err126 = {instancePath,schemaPath:"#/oneOf/4/required",keyword:"required",params:{missingProperty: "kind"},message:"must have required property '"+"kind"+"'"};
if(vErrors === null){
vErrors = [err126];
}
else {
vErrors.push(err126);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err127 = {instancePath,schemaPath:"#/oneOf/4/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err127];
}
else {
vErrors.push(err127);
}
errors++;
}
for(const key11 of Object.keys(data)){
if(!((((key11 === "expression") || (key11 === "id")) || (key11 === "kind")) || (key11 === "span"))){
const err128 = {instancePath,schemaPath:"#/oneOf/4/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key11},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err128];
}
else {
vErrors.push(err128);
}
errors++;
}
}
if(data.expression !== undefined && func0.call(data, "expression")){
if(!(validate27(data.expression, {instancePath:instancePath+"/expression",parentData:data,parentDataProperty:"expression",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate27.errors : vErrors.concat(validate27.errors);
errors = vErrors.length;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data41 = data.id;
if(typeof data41 === "string"){
if(!pattern4.test(data41)){
const err129 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err129];
}
else {
vErrors.push(err129);
}
errors++;
}
}
else {
const err130 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err130];
}
else {
vErrors.push(err130);
}
errors++;
}
}
if(data.kind !== undefined && func0.call(data, "kind")){
let data42 = data.kind;
if(typeof data42 !== "string"){
const err131 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/4/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err131];
}
else {
vErrors.push(err131);
}
errors++;
}
if("expression" !== data42){
const err132 = {instancePath:instancePath+"/kind",schemaPath:"#/oneOf/4/properties/kind/const",keyword:"const",params:{allowedValue: "expression"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err132];
}
else {
vErrors.push(err132);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data43 = data.span;
if(data43 && typeof data43 == "object" && !Array.isArray(data43)){
if((data43.end === undefined) || (!(func0.call(data43, "end")))){
const err133 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err133];
}
else {
vErrors.push(err133);
}
errors++;
}
if((data43.start === undefined) || (!(func0.call(data43, "start")))){
const err134 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err134];
}
else {
vErrors.push(err134);
}
errors++;
}
for(const key12 of Object.keys(data43)){
if(!((key12 === "end") || (key12 === "start"))){
const err135 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key12},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err135];
}
else {
vErrors.push(err135);
}
errors++;
}
}
if(data43.end !== undefined && func0.call(data43, "end")){
let data44 = data43.end;
if(!(((typeof data44 == "number") && (!(data44 % 1) && !isNaN(data44))) && (isFinite(data44)))){
const err136 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err136];
}
else {
vErrors.push(err136);
}
errors++;
}
if((typeof data44 == "number") && (isFinite(data44))){
if(data44 < 0 || isNaN(data44)){
const err137 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err137];
}
else {
vErrors.push(err137);
}
errors++;
}
if(!(formats0.validate(data44))){
const err138 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err138];
}
else {
vErrors.push(err138);
}
errors++;
}
}
}
if(data43.start !== undefined && func0.call(data43, "start")){
let data45 = data43.start;
if(!(((typeof data45 == "number") && (!(data45 % 1) && !isNaN(data45))) && (isFinite(data45)))){
const err139 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err139];
}
else {
vErrors.push(err139);
}
errors++;
}
if((typeof data45 == "number") && (isFinite(data45))){
if(data45 < 0 || isNaN(data45)){
const err140 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err140];
}
else {
vErrors.push(err140);
}
errors++;
}
if(!(formats0.validate(data45))){
const err141 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err141];
}
else {
vErrors.push(err141);
}
errors++;
}
}
}
}
else {
const err142 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err142];
}
else {
vErrors.push(err142);
}
errors++;
}
}
}
else {
const err143 = {instancePath,schemaPath:"#/oneOf/4/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err143];
}
else {
vErrors.push(err143);
}
errors++;
}
var _valid0 = _errs117 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 4];
}
else {
if(_valid0){
valid0 = true;
passing0 = 4;
if(props2 !== true){
props2 = true;
}
}
}
}
}
}
if(!valid0){
const err144 = {instancePath,schemaPath:"#/oneOf",keyword:"oneOf",params:{passingSchemas: passing0},message:"must match exactly one schema in oneOf"};
if(vErrors === null){
vErrors = [err144];
}
else {
vErrors.push(err144);
}
errors++;
}
else {
errors = _errs0;
if(vErrors !== null){
if(_errs0){
vErrors.length = _errs0;
}
else {
vErrors = null;
}
}
}
validate26.errors = vErrors;
evaluated0.props = props2;
return errors === 0;
}
validate26.evaluated = {"dynamicProps":true,"dynamicItems":false};


function validate25(data, {instancePath="", parentData, parentDataProperty, rootData=data, dynamicAnchors={}}={}){
let vErrors = null;
let errors = 0;
const evaluated0 = validate25.evaluated;
if(evaluated0.dynamicProps){
evaluated0.props = undefined;
}
if(evaluated0.dynamicItems){
evaluated0.items = undefined;
}
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err0 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if((data.scopeId === undefined) || (!(func0.call(data, "scopeId")))){
const err1 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "scopeId"},message:"must have required property '"+"scopeId"+"'"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err2 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
if((data.statements === undefined) || (!(func0.call(data, "statements")))){
const err3 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "statements"},message:"must have required property '"+"statements"+"'"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
for(const key0 of Object.keys(data)){
if(!((((key0 === "id") || (key0 === "scopeId")) || (key0 === "span")) || (key0 === "statements"))){
const err4 = {instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data0 = data.id;
if(typeof data0 === "string"){
if(!pattern4.test(data0)){
const err5 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
}
else {
const err6 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
}
if(data.scopeId !== undefined && func0.call(data, "scopeId")){
let data1 = data.scopeId;
if(typeof data1 === "string"){
if(!pattern6.test(data1)){
const err7 = {instancePath:instancePath+"/scopeId",schemaPath:"#/$defs/ScopeId/pattern",keyword:"pattern",params:{pattern: "^scope:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^scope:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
}
else {
const err8 = {instancePath:instancePath+"/scopeId",schemaPath:"#/$defs/ScopeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data2 = data.span;
if(data2 && typeof data2 == "object" && !Array.isArray(data2)){
if((data2.end === undefined) || (!(func0.call(data2, "end")))){
const err9 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
if((data2.start === undefined) || (!(func0.call(data2, "start")))){
const err10 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
for(const key1 of Object.keys(data2)){
if(!((key1 === "end") || (key1 === "start"))){
const err11 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
}
if(data2.end !== undefined && func0.call(data2, "end")){
let data3 = data2.end;
if(!(((typeof data3 == "number") && (!(data3 % 1) && !isNaN(data3))) && (isFinite(data3)))){
const err12 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
if((typeof data3 == "number") && (isFinite(data3))){
if(data3 < 0 || isNaN(data3)){
const err13 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
if(!(formats0.validate(data3))){
const err14 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
}
}
if(data2.start !== undefined && func0.call(data2, "start")){
let data4 = data2.start;
if(!(((typeof data4 == "number") && (!(data4 % 1) && !isNaN(data4))) && (isFinite(data4)))){
const err15 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
if((typeof data4 == "number") && (isFinite(data4))){
if(data4 < 0 || isNaN(data4)){
const err16 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
if(!(formats0.validate(data4))){
const err17 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
}
}
}
}
else {
const err18 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err18];
}
else {
vErrors.push(err18);
}
errors++;
}
}
if(data.statements !== undefined && func0.call(data, "statements")){
let data5 = data.statements;
if(Array.isArray(data5)){
const len0 = data5.length;
for(let i0=0; i0<len0; i0++){
if(!(validate26(data5[i0], {instancePath:instancePath+"/statements/" + i0,parentData:data5,parentDataProperty:i0,rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate26.errors : vErrors.concat(validate26.errors);
errors = vErrors.length;
}
}
}
else {
const err19 = {instancePath:instancePath+"/statements",schemaPath:"#/properties/statements/type",keyword:"type",params:{type: "array"},message:"must be array"};
if(vErrors === null){
vErrors = [err19];
}
else {
vErrors.push(err19);
}
errors++;
}
}
}
else {
const err20 = {instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err20];
}
else {
vErrors.push(err20);
}
errors++;
}
validate25.errors = vErrors;
return errors === 0;
}
validate25.evaluated = {"props":true,"dynamicProps":false,"dynamicItems":false};


function validate24(data, {instancePath="", parentData, parentDataProperty, rootData=data, dynamicAnchors={}}={}){
let vErrors = null;
let errors = 0;
const evaluated0 = validate24.evaluated;
if(evaluated0.dynamicProps){
evaluated0.props = undefined;
}
if(evaluated0.dynamicItems){
evaluated0.items = undefined;
}
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.body === undefined) || (!(func0.call(data, "body")))){
const err0 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "body"},message:"must have required property '"+"body"+"'"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err1 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
if((data.nameSpan === undefined) || (!(func0.call(data, "nameSpan")))){
const err2 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "nameSpan"},message:"must have required property '"+"nameSpan"+"'"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err3 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
for(const key0 of Object.keys(data)){
if(!((((key0 === "body") || (key0 === "id")) || (key0 === "nameSpan")) || (key0 === "span"))){
const err4 = {instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
}
if(data.body !== undefined && func0.call(data, "body")){
if(!(validate25(data.body, {instancePath:instancePath+"/body",parentData:data,parentDataProperty:"body",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate25.errors : vErrors.concat(validate25.errors);
errors = vErrors.length;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data1 = data.id;
if(typeof data1 === "string"){
if(!pattern4.test(data1)){
const err5 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
}
else {
const err6 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
}
if(data.nameSpan !== undefined && func0.call(data, "nameSpan")){
let data2 = data.nameSpan;
if(data2 && typeof data2 == "object" && !Array.isArray(data2)){
if((data2.end === undefined) || (!(func0.call(data2, "end")))){
const err7 = {instancePath:instancePath+"/nameSpan",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
if((data2.start === undefined) || (!(func0.call(data2, "start")))){
const err8 = {instancePath:instancePath+"/nameSpan",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
for(const key1 of Object.keys(data2)){
if(!((key1 === "end") || (key1 === "start"))){
const err9 = {instancePath:instancePath+"/nameSpan",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
}
if(data2.end !== undefined && func0.call(data2, "end")){
let data3 = data2.end;
if(!(((typeof data3 == "number") && (!(data3 % 1) && !isNaN(data3))) && (isFinite(data3)))){
const err10 = {instancePath:instancePath+"/nameSpan/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
if((typeof data3 == "number") && (isFinite(data3))){
if(data3 < 0 || isNaN(data3)){
const err11 = {instancePath:instancePath+"/nameSpan/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
if(!(formats0.validate(data3))){
const err12 = {instancePath:instancePath+"/nameSpan/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
}
}
if(data2.start !== undefined && func0.call(data2, "start")){
let data4 = data2.start;
if(!(((typeof data4 == "number") && (!(data4 % 1) && !isNaN(data4))) && (isFinite(data4)))){
const err13 = {instancePath:instancePath+"/nameSpan/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
if((typeof data4 == "number") && (isFinite(data4))){
if(data4 < 0 || isNaN(data4)){
const err14 = {instancePath:instancePath+"/nameSpan/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
if(!(formats0.validate(data4))){
const err15 = {instancePath:instancePath+"/nameSpan/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
}
}
}
else {
const err16 = {instancePath:instancePath+"/nameSpan",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data5 = data.span;
if(data5 && typeof data5 == "object" && !Array.isArray(data5)){
if((data5.end === undefined) || (!(func0.call(data5, "end")))){
const err17 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
}
if((data5.start === undefined) || (!(func0.call(data5, "start")))){
const err18 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err18];
}
else {
vErrors.push(err18);
}
errors++;
}
for(const key2 of Object.keys(data5)){
if(!((key2 === "end") || (key2 === "start"))){
const err19 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key2},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err19];
}
else {
vErrors.push(err19);
}
errors++;
}
}
if(data5.end !== undefined && func0.call(data5, "end")){
let data6 = data5.end;
if(!(((typeof data6 == "number") && (!(data6 % 1) && !isNaN(data6))) && (isFinite(data6)))){
const err20 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err20];
}
else {
vErrors.push(err20);
}
errors++;
}
if((typeof data6 == "number") && (isFinite(data6))){
if(data6 < 0 || isNaN(data6)){
const err21 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err21];
}
else {
vErrors.push(err21);
}
errors++;
}
if(!(formats0.validate(data6))){
const err22 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err22];
}
else {
vErrors.push(err22);
}
errors++;
}
}
}
if(data5.start !== undefined && func0.call(data5, "start")){
let data7 = data5.start;
if(!(((typeof data7 == "number") && (!(data7 % 1) && !isNaN(data7))) && (isFinite(data7)))){
const err23 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err23];
}
else {
vErrors.push(err23);
}
errors++;
}
if((typeof data7 == "number") && (isFinite(data7))){
if(data7 < 0 || isNaN(data7)){
const err24 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err24];
}
else {
vErrors.push(err24);
}
errors++;
}
if(!(formats0.validate(data7))){
const err25 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err25];
}
else {
vErrors.push(err25);
}
errors++;
}
}
}
}
else {
const err26 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err26];
}
else {
vErrors.push(err26);
}
errors++;
}
}
}
else {
const err27 = {instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err27];
}
else {
vErrors.push(err27);
}
errors++;
}
validate24.errors = vErrors;
return errors === 0;
}
validate24.evaluated = {"props":true,"dynamicProps":false,"dynamicItems":false};

const schema103 = {"additionalProperties":false,"properties":{"blockId":{"$ref":"#/$defs/NodeId"},"id":{"$ref":"#/$defs/ScopeId"},"parentId":{"anyOf":[{"$ref":"#/$defs/ScopeId"},{"type":"null"}]},"span":{"$ref":"#/$defs/Span"}},"required":["blockId","id","parentId","span"],"type":"object"};

function validate49(data, {instancePath="", parentData, parentDataProperty, rootData=data, dynamicAnchors={}}={}){
let vErrors = null;
let errors = 0;
const evaluated0 = validate49.evaluated;
if(evaluated0.dynamicProps){
evaluated0.props = undefined;
}
if(evaluated0.dynamicItems){
evaluated0.items = undefined;
}
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.blockId === undefined) || (!(func0.call(data, "blockId")))){
const err0 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "blockId"},message:"must have required property '"+"blockId"+"'"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err1 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
if((data.parentId === undefined) || (!(func0.call(data, "parentId")))){
const err2 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "parentId"},message:"must have required property '"+"parentId"+"'"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err3 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
for(const key0 of Object.keys(data)){
if(!((((key0 === "blockId") || (key0 === "id")) || (key0 === "parentId")) || (key0 === "span"))){
const err4 = {instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
}
if(data.blockId !== undefined && func0.call(data, "blockId")){
let data0 = data.blockId;
if(typeof data0 === "string"){
if(!pattern4.test(data0)){
const err5 = {instancePath:instancePath+"/blockId",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
}
else {
const err6 = {instancePath:instancePath+"/blockId",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data1 = data.id;
if(typeof data1 === "string"){
if(!pattern6.test(data1)){
const err7 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/ScopeId/pattern",keyword:"pattern",params:{pattern: "^scope:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^scope:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
}
else {
const err8 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/ScopeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
}
if(data.parentId !== undefined && func0.call(data, "parentId")){
let data2 = data.parentId;
const _errs9 = errors;
let valid3 = false;
const _errs10 = errors;
if(typeof data2 === "string"){
if(!pattern6.test(data2)){
const err9 = {instancePath:instancePath+"/parentId",schemaPath:"#/$defs/ScopeId/pattern",keyword:"pattern",params:{pattern: "^scope:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^scope:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
}
else {
const err10 = {instancePath:instancePath+"/parentId",schemaPath:"#/$defs/ScopeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
var _valid0 = _errs10 === errors;
valid3 = valid3 || _valid0;
const _errs13 = errors;
if(data2 !== null){
const err11 = {instancePath:instancePath+"/parentId",schemaPath:"#/properties/parentId/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
var _valid0 = _errs13 === errors;
valid3 = valid3 || _valid0;
if(!valid3){
const err12 = {instancePath:instancePath+"/parentId",schemaPath:"#/properties/parentId/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
else {
errors = _errs9;
if(vErrors !== null){
if(_errs9){
vErrors.length = _errs9;
}
else {
vErrors = null;
}
}
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data3 = data.span;
if(data3 && typeof data3 == "object" && !Array.isArray(data3)){
if((data3.end === undefined) || (!(func0.call(data3, "end")))){
const err13 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
if((data3.start === undefined) || (!(func0.call(data3, "start")))){
const err14 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
for(const key1 of Object.keys(data3)){
if(!((key1 === "end") || (key1 === "start"))){
const err15 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
}
if(data3.end !== undefined && func0.call(data3, "end")){
let data4 = data3.end;
if(!(((typeof data4 == "number") && (!(data4 % 1) && !isNaN(data4))) && (isFinite(data4)))){
const err16 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
if((typeof data4 == "number") && (isFinite(data4))){
if(data4 < 0 || isNaN(data4)){
const err17 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
}
if(!(formats0.validate(data4))){
const err18 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err18];
}
else {
vErrors.push(err18);
}
errors++;
}
}
}
if(data3.start !== undefined && func0.call(data3, "start")){
let data5 = data3.start;
if(!(((typeof data5 == "number") && (!(data5 % 1) && !isNaN(data5))) && (isFinite(data5)))){
const err19 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err19];
}
else {
vErrors.push(err19);
}
errors++;
}
if((typeof data5 == "number") && (isFinite(data5))){
if(data5 < 0 || isNaN(data5)){
const err20 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err20];
}
else {
vErrors.push(err20);
}
errors++;
}
if(!(formats0.validate(data5))){
const err21 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err21];
}
else {
vErrors.push(err21);
}
errors++;
}
}
}
}
else {
const err22 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err22];
}
else {
vErrors.push(err22);
}
errors++;
}
}
}
else {
const err23 = {instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err23];
}
else {
vErrors.push(err23);
}
errors++;
}
validate49.errors = vErrors;
return errors === 0;
}
validate49.evaluated = {"props":true,"dynamicProps":false,"dynamicItems":false};


function validate21(data, {instancePath="", parentData, parentDataProperty, rootData=data, dynamicAnchors={}}={}){
let vErrors = null;
let errors = 0;
const evaluated0 = validate21.evaluated;
if(evaluated0.dynamicProps){
evaluated0.props = undefined;
}
if(evaluated0.dynamicItems){
evaluated0.items = undefined;
}
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.bindings === undefined) || (!(func0.call(data, "bindings")))){
const err0 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "bindings"},message:"must have required property '"+"bindings"+"'"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if((data.id === undefined) || (!(func0.call(data, "id")))){
const err1 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "id"},message:"must have required property '"+"id"+"'"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
if((data.main === undefined) || (!(func0.call(data, "main")))){
const err2 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "main"},message:"must have required property '"+"main"+"'"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
if((data.scopes === undefined) || (!(func0.call(data, "scopes")))){
const err3 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "scopes"},message:"must have required property '"+"scopes"+"'"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err4 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
for(const key0 of Object.keys(data)){
if(!(((((key0 === "bindings") || (key0 === "id")) || (key0 === "main")) || (key0 === "scopes")) || (key0 === "span"))){
const err5 = {instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
}
if(data.bindings !== undefined && func0.call(data, "bindings")){
let data0 = data.bindings;
if(Array.isArray(data0)){
const len0 = data0.length;
for(let i0=0; i0<len0; i0++){
if(!(validate22(data0[i0], {instancePath:instancePath+"/bindings/" + i0,parentData:data0,parentDataProperty:i0,rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate22.errors : vErrors.concat(validate22.errors);
errors = vErrors.length;
}
}
}
else {
const err6 = {instancePath:instancePath+"/bindings",schemaPath:"#/properties/bindings/type",keyword:"type",params:{type: "array"},message:"must be array"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
}
if(data.id !== undefined && func0.call(data, "id")){
let data2 = data.id;
if(typeof data2 === "string"){
if(!pattern4.test(data2)){
const err7 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/pattern",keyword:"pattern",params:{pattern: "^node:(0|[1-9][0-9]*)$"},message:"must match pattern \""+"^node:(0|[1-9][0-9]*)$"+"\""};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
}
else {
const err8 = {instancePath:instancePath+"/id",schemaPath:"#/$defs/NodeId/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
}
if(data.main !== undefined && func0.call(data, "main")){
if(!(validate24(data.main, {instancePath:instancePath+"/main",parentData:data,parentDataProperty:"main",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate24.errors : vErrors.concat(validate24.errors);
errors = vErrors.length;
}
}
if(data.scopes !== undefined && func0.call(data, "scopes")){
let data4 = data.scopes;
if(Array.isArray(data4)){
const len1 = data4.length;
for(let i1=0; i1<len1; i1++){
if(!(validate49(data4[i1], {instancePath:instancePath+"/scopes/" + i1,parentData:data4,parentDataProperty:i1,rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate49.errors : vErrors.concat(validate49.errors);
errors = vErrors.length;
}
}
}
else {
const err9 = {instancePath:instancePath+"/scopes",schemaPath:"#/properties/scopes/type",keyword:"type",params:{type: "array"},message:"must be array"};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data6 = data.span;
if(data6 && typeof data6 == "object" && !Array.isArray(data6)){
if((data6.end === undefined) || (!(func0.call(data6, "end")))){
const err10 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
if((data6.start === undefined) || (!(func0.call(data6, "start")))){
const err11 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
for(const key1 of Object.keys(data6)){
if(!((key1 === "end") || (key1 === "start"))){
const err12 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
}
if(data6.end !== undefined && func0.call(data6, "end")){
let data7 = data6.end;
if(!(((typeof data7 == "number") && (!(data7 % 1) && !isNaN(data7))) && (isFinite(data7)))){
const err13 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
if((typeof data7 == "number") && (isFinite(data7))){
if(data7 < 0 || isNaN(data7)){
const err14 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
if(!(formats0.validate(data7))){
const err15 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
}
}
if(data6.start !== undefined && func0.call(data6, "start")){
let data8 = data6.start;
if(!(((typeof data8 == "number") && (!(data8 % 1) && !isNaN(data8))) && (isFinite(data8)))){
const err16 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
if((typeof data8 == "number") && (isFinite(data8))){
if(data8 < 0 || isNaN(data8)){
const err17 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
}
if(!(formats0.validate(data8))){
const err18 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err18];
}
else {
vErrors.push(err18);
}
errors++;
}
}
}
}
else {
const err19 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err19];
}
else {
vErrors.push(err19);
}
errors++;
}
}
}
else {
const err20 = {instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err20];
}
else {
vErrors.push(err20);
}
errors++;
}
validate21.errors = vErrors;
return errors === 0;
}
validate21.evaluated = {"props":true,"dynamicProps":false,"dynamicItems":false};

const schema109 = {"additionalProperties":false,"properties":{"code":{"type":["string","null"]},"explanation":{"type":["string","null"]},"message":{"type":"string"},"origin":{"$ref":"#/$defs/DiagnosticOrigin"},"related":{"items":{"$ref":"#/$defs/RelatedInformation"},"type":"array"},"severity":{"$ref":"#/$defs/Severity"},"span":{"anyOf":[{"$ref":"#/$defs/Span"},{"type":"null"}]}},"required":["code","explanation","message","origin","related","severity","span"],"type":"object"};
const schema110 = {"enum":["antlr","syn","subset","rustc","model"],"type":"string"};
const schema113 = {"enum":["error","warning","note"],"type":"string"};
const schema111 = {"additionalProperties":false,"properties":{"message":{"type":"string"},"span":{"anyOf":[{"$ref":"#/$defs/Span"},{"type":"null"}]}},"required":["message","span"],"type":"object"};

function validate53(data, {instancePath="", parentData, parentDataProperty, rootData=data, dynamicAnchors={}}={}){
let vErrors = null;
let errors = 0;
const evaluated0 = validate53.evaluated;
if(evaluated0.dynamicProps){
evaluated0.props = undefined;
}
if(evaluated0.dynamicItems){
evaluated0.items = undefined;
}
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.message === undefined) || (!(func0.call(data, "message")))){
const err0 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "message"},message:"must have required property '"+"message"+"'"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err1 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
for(const key0 of Object.keys(data)){
if(!((key0 === "message") || (key0 === "span"))){
const err2 = {instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
}
if(data.message !== undefined && func0.call(data, "message")){
if(typeof data.message !== "string"){
const err3 = {instancePath:instancePath+"/message",schemaPath:"#/properties/message/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data1 = data.span;
const _errs5 = errors;
let valid1 = false;
const _errs6 = errors;
if(data1 && typeof data1 == "object" && !Array.isArray(data1)){
if((data1.end === undefined) || (!(func0.call(data1, "end")))){
const err4 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
if((data1.start === undefined) || (!(func0.call(data1, "start")))){
const err5 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
for(const key1 of Object.keys(data1)){
if(!((key1 === "end") || (key1 === "start"))){
const err6 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
}
if(data1.end !== undefined && func0.call(data1, "end")){
let data2 = data1.end;
if(!(((typeof data2 == "number") && (!(data2 % 1) && !isNaN(data2))) && (isFinite(data2)))){
const err7 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
if((typeof data2 == "number") && (isFinite(data2))){
if(data2 < 0 || isNaN(data2)){
const err8 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
if(!(formats0.validate(data2))){
const err9 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
}
}
if(data1.start !== undefined && func0.call(data1, "start")){
let data3 = data1.start;
if(!(((typeof data3 == "number") && (!(data3 % 1) && !isNaN(data3))) && (isFinite(data3)))){
const err10 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
if((typeof data3 == "number") && (isFinite(data3))){
if(data3 < 0 || isNaN(data3)){
const err11 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
if(!(formats0.validate(data3))){
const err12 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
}
}
}
else {
const err13 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
var _valid0 = _errs6 === errors;
valid1 = valid1 || _valid0;
const _errs14 = errors;
if(data1 !== null){
const err14 = {instancePath:instancePath+"/span",schemaPath:"#/properties/span/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
var _valid0 = _errs14 === errors;
valid1 = valid1 || _valid0;
if(!valid1){
const err15 = {instancePath:instancePath+"/span",schemaPath:"#/properties/span/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
else {
errors = _errs5;
if(vErrors !== null){
if(_errs5){
vErrors.length = _errs5;
}
else {
vErrors = null;
}
}
}
}
}
else {
const err16 = {instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
validate53.errors = vErrors;
return errors === 0;
}
validate53.evaluated = {"props":true,"dynamicProps":false,"dynamicItems":false};


function validate52(data, {instancePath="", parentData, parentDataProperty, rootData=data, dynamicAnchors={}}={}){
let vErrors = null;
let errors = 0;
const evaluated0 = validate52.evaluated;
if(evaluated0.dynamicProps){
evaluated0.props = undefined;
}
if(evaluated0.dynamicItems){
evaluated0.items = undefined;
}
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.code === undefined) || (!(func0.call(data, "code")))){
const err0 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "code"},message:"must have required property '"+"code"+"'"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if((data.explanation === undefined) || (!(func0.call(data, "explanation")))){
const err1 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "explanation"},message:"must have required property '"+"explanation"+"'"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
if((data.message === undefined) || (!(func0.call(data, "message")))){
const err2 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "message"},message:"must have required property '"+"message"+"'"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
if((data.origin === undefined) || (!(func0.call(data, "origin")))){
const err3 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "origin"},message:"must have required property '"+"origin"+"'"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
if((data.related === undefined) || (!(func0.call(data, "related")))){
const err4 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "related"},message:"must have required property '"+"related"+"'"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
if((data.severity === undefined) || (!(func0.call(data, "severity")))){
const err5 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "severity"},message:"must have required property '"+"severity"+"'"};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
if((data.span === undefined) || (!(func0.call(data, "span")))){
const err6 = {instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: "span"},message:"must have required property '"+"span"+"'"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
for(const key0 of Object.keys(data)){
if(!(((((((key0 === "code") || (key0 === "explanation")) || (key0 === "message")) || (key0 === "origin")) || (key0 === "related")) || (key0 === "severity")) || (key0 === "span"))){
const err7 = {instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
}
if(data.code !== undefined && func0.call(data, "code")){
let data0 = data.code;
if((typeof data0 !== "string") && (data0 !== null)){
const err8 = {instancePath:instancePath+"/code",schemaPath:"#/properties/code/type",keyword:"type",params:{type: schema109.properties.code.type},message:"must be string,null"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
}
if(data.explanation !== undefined && func0.call(data, "explanation")){
let data1 = data.explanation;
if((typeof data1 !== "string") && (data1 !== null)){
const err9 = {instancePath:instancePath+"/explanation",schemaPath:"#/properties/explanation/type",keyword:"type",params:{type: schema109.properties.explanation.type},message:"must be string,null"};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
}
if(data.message !== undefined && func0.call(data, "message")){
if(typeof data.message !== "string"){
const err10 = {instancePath:instancePath+"/message",schemaPath:"#/properties/message/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
}
if(data.origin !== undefined && func0.call(data, "origin")){
let data3 = data.origin;
if(typeof data3 !== "string"){
const err11 = {instancePath:instancePath+"/origin",schemaPath:"#/$defs/DiagnosticOrigin/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
if(!(((((data3 === "antlr") || (data3 === "syn")) || (data3 === "subset")) || (data3 === "rustc")) || (data3 === "model"))){
const err12 = {instancePath:instancePath+"/origin",schemaPath:"#/$defs/DiagnosticOrigin/enum",keyword:"enum",params:{allowedValues: schema110.enum},message:"must be equal to one of the allowed values"};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
}
if(data.related !== undefined && func0.call(data, "related")){
let data4 = data.related;
if(Array.isArray(data4)){
const len0 = data4.length;
for(let i0=0; i0<len0; i0++){
if(!(validate53(data4[i0], {instancePath:instancePath+"/related/" + i0,parentData:data4,parentDataProperty:i0,rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate53.errors : vErrors.concat(validate53.errors);
errors = vErrors.length;
}
}
}
else {
const err13 = {instancePath:instancePath+"/related",schemaPath:"#/properties/related/type",keyword:"type",params:{type: "array"},message:"must be array"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
}
if(data.severity !== undefined && func0.call(data, "severity")){
let data6 = data.severity;
if(typeof data6 !== "string"){
const err14 = {instancePath:instancePath+"/severity",schemaPath:"#/$defs/Severity/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
if(!(((data6 === "error") || (data6 === "warning")) || (data6 === "note"))){
const err15 = {instancePath:instancePath+"/severity",schemaPath:"#/$defs/Severity/enum",keyword:"enum",params:{allowedValues: schema113.enum},message:"must be equal to one of the allowed values"};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
}
if(data.span !== undefined && func0.call(data, "span")){
let data7 = data.span;
const _errs18 = errors;
let valid5 = false;
const _errs19 = errors;
if(data7 && typeof data7 == "object" && !Array.isArray(data7)){
if((data7.end === undefined) || (!(func0.call(data7, "end")))){
const err16 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "end"},message:"must have required property '"+"end"+"'"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
if((data7.start === undefined) || (!(func0.call(data7, "start")))){
const err17 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/required",keyword:"required",params:{missingProperty: "start"},message:"must have required property '"+"start"+"'"};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
}
for(const key1 of Object.keys(data7)){
if(!((key1 === "end") || (key1 === "start"))){
const err18 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err18];
}
else {
vErrors.push(err18);
}
errors++;
}
}
if(data7.end !== undefined && func0.call(data7, "end")){
let data8 = data7.end;
if(!(((typeof data8 == "number") && (!(data8 % 1) && !isNaN(data8))) && (isFinite(data8)))){
const err19 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err19];
}
else {
vErrors.push(err19);
}
errors++;
}
if((typeof data8 == "number") && (isFinite(data8))){
if(data8 < 0 || isNaN(data8)){
const err20 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err20];
}
else {
vErrors.push(err20);
}
errors++;
}
if(!(formats0.validate(data8))){
const err21 = {instancePath:instancePath+"/span/end",schemaPath:"#/$defs/Span/properties/end/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err21];
}
else {
vErrors.push(err21);
}
errors++;
}
}
}
if(data7.start !== undefined && func0.call(data7, "start")){
let data9 = data7.start;
if(!(((typeof data9 == "number") && (!(data9 % 1) && !isNaN(data9))) && (isFinite(data9)))){
const err22 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err22];
}
else {
vErrors.push(err22);
}
errors++;
}
if((typeof data9 == "number") && (isFinite(data9))){
if(data9 < 0 || isNaN(data9)){
const err23 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err23];
}
else {
vErrors.push(err23);
}
errors++;
}
if(!(formats0.validate(data9))){
const err24 = {instancePath:instancePath+"/span/start",schemaPath:"#/$defs/Span/properties/start/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err24];
}
else {
vErrors.push(err24);
}
errors++;
}
}
}
}
else {
const err25 = {instancePath:instancePath+"/span",schemaPath:"#/$defs/Span/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err25];
}
else {
vErrors.push(err25);
}
errors++;
}
var _valid0 = _errs19 === errors;
valid5 = valid5 || _valid0;
const _errs27 = errors;
if(data7 !== null){
const err26 = {instancePath:instancePath+"/span",schemaPath:"#/properties/span/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err26];
}
else {
vErrors.push(err26);
}
errors++;
}
var _valid0 = _errs27 === errors;
valid5 = valid5 || _valid0;
if(!valid5){
const err27 = {instancePath:instancePath+"/span",schemaPath:"#/properties/span/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err27];
}
else {
vErrors.push(err27);
}
errors++;
}
else {
errors = _errs18;
if(vErrors !== null){
if(_errs18){
vErrors.length = _errs18;
}
else {
vErrors = null;
}
}
}
}
}
else {
const err28 = {instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err28];
}
else {
vErrors.push(err28);
}
errors++;
}
validate52.errors = vErrors;
return errors === 0;
}
validate52.evaluated = {"props":true,"dynamicProps":false,"dynamicItems":false};


function validate20(data, {instancePath="", parentData, parentDataProperty, rootData=data, dynamicAnchors={}}={}){
/*# sourceURL="https://rustor.local/contracts/0.2/language.schema.json" */;
let vErrors = null;
let errors = 0;
const evaluated0 = validate20.evaluated;
if(evaluated0.dynamicProps){
evaluated0.props = undefined;
}
if(evaluated0.dynamicItems){
evaluated0.items = undefined;
}
const _errs0 = errors;
let valid0 = false;
let passing0 = null;
const _errs1 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.ast === undefined) || (!(func0.call(data, "ast")))){
const err0 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "ast"},message:"must have required property '"+"ast"+"'"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if((data.diagnostics === undefined) || (!(func0.call(data, "diagnostics")))){
const err1 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "diagnostics"},message:"must have required property '"+"diagnostics"+"'"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
if((data.outcome === undefined) || (!(func0.call(data, "outcome")))){
const err2 = {instancePath,schemaPath:"#/oneOf/0/required",keyword:"required",params:{missingProperty: "outcome"},message:"must have required property '"+"outcome"+"'"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
for(const key0 of Object.keys(data)){
if(!(((key0 === "ast") || (key0 === "diagnostics")) || (key0 === "outcome"))){
const err3 = {instancePath,schemaPath:"#/oneOf/0/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
}
if(data.ast !== undefined && func0.call(data, "ast")){
let data0 = data.ast;
const _errs5 = errors;
let valid2 = false;
const _errs6 = errors;
if(!(validate21(data0, {instancePath:instancePath+"/ast",parentData:data,parentDataProperty:"ast",rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate21.errors : vErrors.concat(validate21.errors);
errors = vErrors.length;
}
var _valid1 = _errs6 === errors;
valid2 = valid2 || _valid1;
const _errs7 = errors;
if(data0 !== null){
const err4 = {instancePath:instancePath+"/ast",schemaPath:"#/oneOf/0/properties/ast/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
var _valid1 = _errs7 === errors;
valid2 = valid2 || _valid1;
if(!valid2){
const err5 = {instancePath:instancePath+"/ast",schemaPath:"#/oneOf/0/properties/ast/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
else {
errors = _errs5;
if(vErrors !== null){
if(_errs5){
vErrors.length = _errs5;
}
else {
vErrors = null;
}
}
}
}
if(data.diagnostics !== undefined && func0.call(data, "diagnostics")){
let data1 = data.diagnostics;
if(Array.isArray(data1)){
const len0 = data1.length;
for(let i0=0; i0<len0; i0++){
if(!(validate52(data1[i0], {instancePath:instancePath+"/diagnostics/" + i0,parentData:data1,parentDataProperty:i0,rootData,dynamicAnchors}))){
vErrors = vErrors === null ? validate52.errors : vErrors.concat(validate52.errors);
errors = vErrors.length;
}
}
}
else {
const err6 = {instancePath:instancePath+"/diagnostics",schemaPath:"#/oneOf/0/properties/diagnostics/type",keyword:"type",params:{type: "array"},message:"must be array"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
}
if(data.outcome !== undefined && func0.call(data, "outcome")){
let data3 = data.outcome;
if(typeof data3 !== "string"){
const err7 = {instancePath:instancePath+"/outcome",schemaPath:"#/oneOf/0/properties/outcome/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
if("analysis" !== data3){
const err8 = {instancePath:instancePath+"/outcome",schemaPath:"#/oneOf/0/properties/outcome/const",keyword:"const",params:{allowedValue: "analysis"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
}
}
else {
const err9 = {instancePath,schemaPath:"#/oneOf/0/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
var _valid0 = _errs1 === errors;
if(_valid0){
valid0 = true;
passing0 = 0;
var props1 = true;
}
const _errs14 = errors;
if(data && typeof data == "object" && !Array.isArray(data)){
if((data.limit === undefined) || (!(func0.call(data, "limit")))){
const err10 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "limit"},message:"must have required property '"+"limit"+"'"};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
if((data.maximum === undefined) || (!(func0.call(data, "maximum")))){
const err11 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "maximum"},message:"must have required property '"+"maximum"+"'"};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
if((data.outcome === undefined) || (!(func0.call(data, "outcome")))){
const err12 = {instancePath,schemaPath:"#/oneOf/1/required",keyword:"required",params:{missingProperty: "outcome"},message:"must have required property '"+"outcome"+"'"};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
for(const key1 of Object.keys(data)){
if(!(((key1 === "limit") || (key1 === "maximum")) || (key1 === "outcome"))){
const err13 = {instancePath,schemaPath:"#/oneOf/1/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
}
if(data.limit !== undefined && func0.call(data, "limit")){
let data4 = data.limit;
if(typeof data4 !== "string"){
const err14 = {instancePath:instancePath+"/limit",schemaPath:"#/$defs/LimitKind/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
if(!(((data4 === "source_bytes") || (data4 === "nesting_depth")) || (data4 === "ast_nodes"))){
const err15 = {instancePath:instancePath+"/limit",schemaPath:"#/$defs/LimitKind/enum",keyword:"enum",params:{allowedValues: schema115.enum},message:"must be equal to one of the allowed values"};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
}
if(data.maximum !== undefined && func0.call(data, "maximum")){
let data5 = data.maximum;
if(!(((typeof data5 == "number") && (!(data5 % 1) && !isNaN(data5))) && (isFinite(data5)))){
const err16 = {instancePath:instancePath+"/maximum",schemaPath:"#/oneOf/1/properties/maximum/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
if((typeof data5 == "number") && (isFinite(data5))){
if(data5 < 0 || isNaN(data5)){
const err17 = {instancePath:instancePath+"/maximum",schemaPath:"#/oneOf/1/properties/maximum/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
}
if(!(formats0.validate(data5))){
const err18 = {instancePath:instancePath+"/maximum",schemaPath:"#/oneOf/1/properties/maximum/format",keyword:"format",params:{format: "uint32"},message:"must match format \""+"uint32"+"\""};
if(vErrors === null){
vErrors = [err18];
}
else {
vErrors.push(err18);
}
errors++;
}
}
}
if(data.outcome !== undefined && func0.call(data, "outcome")){
let data6 = data.outcome;
if(typeof data6 !== "string"){
const err19 = {instancePath:instancePath+"/outcome",schemaPath:"#/oneOf/1/properties/outcome/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err19];
}
else {
vErrors.push(err19);
}
errors++;
}
if("limit_exceeded" !== data6){
const err20 = {instancePath:instancePath+"/outcome",schemaPath:"#/oneOf/1/properties/outcome/const",keyword:"const",params:{allowedValue: "limit_exceeded"},message:"must be equal to constant"};
if(vErrors === null){
vErrors = [err20];
}
else {
vErrors.push(err20);
}
errors++;
}
}
}
else {
const err21 = {instancePath,schemaPath:"#/oneOf/1/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err21];
}
else {
vErrors.push(err21);
}
errors++;
}
var _valid0 = _errs14 === errors;
if(_valid0 && valid0){
valid0 = false;
passing0 = [passing0, 1];
}
else {
if(_valid0){
valid0 = true;
passing0 = 1;
if(props1 !== true){
props1 = true;
}
}
}
if(!valid0){
const err22 = {instancePath,schemaPath:"#/oneOf",keyword:"oneOf",params:{passingSchemas: passing0},message:"must match exactly one schema in oneOf"};
if(vErrors === null){
vErrors = [err22];
}
else {
vErrors.push(err22);
}
errors++;
}
else {
errors = _errs0;
if(vErrors !== null){
if(_errs0){
vErrors.length = _errs0;
}
else {
vErrors = null;
}
}
}
validate20.errors = vErrors;
evaluated0.props = props1;
return errors === 0;
}
validate20.evaluated = {"dynamicProps":true,"dynamicItems":false};
