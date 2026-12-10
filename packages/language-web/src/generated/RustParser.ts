// @ts-nocheck
// Generado por ANTLR 4.13.2 desde grammar/ (sha256 9a0d324c3b763626430c61c03596d6667275e675ebcb10164e7fb3f9c810cb39).
// No editar a mano: ejecute pnpm --filter @rustor/language-web generate.
// noinspection ES6UnusedImports,JSUnusedGlobalSymbols,JSUnusedLocalSymbols

import { ATN, ATNDeserializer, DFA, FailedPredicateException, RecognitionException, NoViableAltException, BailErrorStrategy, Parser, ParserATNSimulator, RuleContext, ParserRuleContext, PredictionMode, PredictionContextCache, TerminalNode, RuleNode, Token, Interval, IntervalSet } from "antlr4";
import type { DecisionState, TokenStream } from "antlr4";
import RustParserVisitor from "./RustParserVisitor.js";

// for running tests with parameters, TODO: discuss strategy for typed parameters in CI
// eslint-disable-next-line no-unused-vars
type int = number;

import RustParserBase from "../antlr/RustParserBase.js";

export default class RustParser extends RustParserBase {
	public static readonly KW_AS = 1;
	public static readonly KW_BREAK = 2;
	public static readonly KW_CONST = 3;
	public static readonly KW_CONTINUE = 4;
	public static readonly KW_CRATE = 5;
	public static readonly KW_ELSE = 6;
	public static readonly KW_ENUM = 7;
	public static readonly KW_EXTERN = 8;
	public static readonly KW_FALSE = 9;
	public static readonly KW_FN = 10;
	public static readonly KW_FOR = 11;
	public static readonly KW_IF = 12;
	public static readonly KW_IMPL = 13;
	public static readonly KW_IN = 14;
	public static readonly KW_LET = 15;
	public static readonly KW_LOOP = 16;
	public static readonly KW_MATCH = 17;
	public static readonly KW_MOD = 18;
	public static readonly KW_MOVE = 19;
	public static readonly KW_MUT = 20;
	public static readonly KW_PUB = 21;
	public static readonly KW_REF = 22;
	public static readonly KW_RETURN = 23;
	public static readonly KW_SELFVALUE = 24;
	public static readonly KW_SELFTYPE = 25;
	public static readonly KW_STATIC = 26;
	public static readonly KW_STRUCT = 27;
	public static readonly KW_SUPER = 28;
	public static readonly KW_TRAIT = 29;
	public static readonly KW_TRUE = 30;
	public static readonly KW_TYPE = 31;
	public static readonly KW_UNSAFE = 32;
	public static readonly KW_USE = 33;
	public static readonly KW_WHERE = 34;
	public static readonly KW_WHILE = 35;
	public static readonly KW_ASYNC = 36;
	public static readonly KW_AWAIT = 37;
	public static readonly KW_DYN = 38;
	public static readonly KW_ABSTRACT = 39;
	public static readonly KW_BECOME = 40;
	public static readonly KW_BOX = 41;
	public static readonly KW_DO = 42;
	public static readonly KW_FINAL = 43;
	public static readonly KW_MACRO = 44;
	public static readonly KW_OVERRIDE = 45;
	public static readonly KW_PRIV = 46;
	public static readonly KW_TYPEOF = 47;
	public static readonly KW_UNSIZED = 48;
	public static readonly KW_VIRTUAL = 49;
	public static readonly KW_YIELD = 50;
	public static readonly KW_TRY = 51;
	public static readonly KW_UNION = 52;
	public static readonly KW_STATICLIFETIME = 53;
	public static readonly KW_MACRORULES = 54;
	public static readonly KW_UNDERLINELIFETIME = 55;
	public static readonly KW_DOLLARCRATE = 56;
	public static readonly NON_KEYWORD_IDENTIFIER = 57;
	public static readonly RAW_IDENTIFIER = 58;
	public static readonly LINE_COMMENT = 59;
	public static readonly BLOCK_COMMENT = 60;
	public static readonly INNER_LINE_DOC = 61;
	public static readonly INNER_BLOCK_DOC = 62;
	public static readonly OUTER_LINE_DOC = 63;
	public static readonly OUTER_BLOCK_DOC = 64;
	public static readonly BLOCK_COMMENT_OR_DOC = 65;
	public static readonly WHITESPACE = 66;
	public static readonly NEWLINE = 67;
	public static readonly CHAR_LITERAL = 68;
	public static readonly STRING_LITERAL = 69;
	public static readonly RAW_STRING_LITERAL = 70;
	public static readonly BYTE_LITERAL = 71;
	public static readonly BYTE_STRING_LITERAL = 72;
	public static readonly RAW_BYTE_STRING_LITERAL = 73;
	public static readonly INTEGER_LITERAL = 74;
	public static readonly DEC_LITERAL = 75;
	public static readonly HEX_LITERAL = 76;
	public static readonly OCT_LITERAL = 77;
	public static readonly BIN_LITERAL = 78;
	public static readonly FLOAT_LITERAL = 79;
	public static readonly LIFETIME_OR_LABEL = 80;
	public static readonly PLUS = 81;
	public static readonly MINUS = 82;
	public static readonly STAR = 83;
	public static readonly SLASH = 84;
	public static readonly PERCENT = 85;
	public static readonly CARET = 86;
	public static readonly NOT = 87;
	public static readonly AND = 88;
	public static readonly OR = 89;
	public static readonly ANDAND = 90;
	public static readonly OROR = 91;
	public static readonly PLUSEQ = 92;
	public static readonly MINUSEQ = 93;
	public static readonly STAREQ = 94;
	public static readonly SLASHEQ = 95;
	public static readonly PERCENTEQ = 96;
	public static readonly CARETEQ = 97;
	public static readonly ANDEQ = 98;
	public static readonly OREQ = 99;
	public static readonly SHLEQ = 100;
	public static readonly SHREQ = 101;
	public static readonly EQ = 102;
	public static readonly EQEQ = 103;
	public static readonly NE = 104;
	public static readonly GT = 105;
	public static readonly LT = 106;
	public static readonly GE = 107;
	public static readonly LE = 108;
	public static readonly AT = 109;
	public static readonly UNDERSCORE = 110;
	public static readonly DOT = 111;
	public static readonly DOTDOT = 112;
	public static readonly DOTDOTDOT = 113;
	public static readonly DOTDOTEQ = 114;
	public static readonly COMMA = 115;
	public static readonly SEMI = 116;
	public static readonly COLON = 117;
	public static readonly PATHSEP = 118;
	public static readonly RARROW = 119;
	public static readonly FATARROW = 120;
	public static readonly POUND = 121;
	public static readonly DOLLAR = 122;
	public static readonly QUESTION = 123;
	public static readonly LCURLYBRACE = 124;
	public static readonly RCURLYBRACE = 125;
	public static readonly LSQUAREBRACKET = 126;
	public static readonly RSQUAREBRACKET = 127;
	public static readonly LPAREN = 128;
	public static readonly RPAREN = 129;
	public static override readonly EOF = Token.EOF;
	public static readonly RULE_crate = 0;
	public static readonly RULE_macroInvocation = 1;
	public static readonly RULE_delimTokenTree = 2;
	public static readonly RULE_tokenTree = 3;
	public static readonly RULE_tokenTreeToken = 4;
	public static readonly RULE_macroInvocationSemi = 5;
	public static readonly RULE_macroRulesDefinition = 6;
	public static readonly RULE_macroRulesDef = 7;
	public static readonly RULE_macroRules = 8;
	public static readonly RULE_macroRule = 9;
	public static readonly RULE_macroMatcher = 10;
	public static readonly RULE_macroMatch = 11;
	public static readonly RULE_macroMatchToken = 12;
	public static readonly RULE_macroFragSpec = 13;
	public static readonly RULE_macroRepSep = 14;
	public static readonly RULE_macroRepOp = 15;
	public static readonly RULE_macroTranscriber = 16;
	public static readonly RULE_item = 17;
	public static readonly RULE_visItem = 18;
	public static readonly RULE_macroItem = 19;
	public static readonly RULE_module = 20;
	public static readonly RULE_externCrate = 21;
	public static readonly RULE_crateRef = 22;
	public static readonly RULE_asClause = 23;
	public static readonly RULE_useDeclaration = 24;
	public static readonly RULE_useTree = 25;
	public static readonly RULE_function_ = 26;
	public static readonly RULE_functionQualifiers = 27;
	public static readonly RULE_abi = 28;
	public static readonly RULE_functionParameters = 29;
	public static readonly RULE_selfParam = 30;
	public static readonly RULE_shorthandSelf = 31;
	public static readonly RULE_typedSelf = 32;
	public static readonly RULE_functionParam = 33;
	public static readonly RULE_functionParamPattern = 34;
	public static readonly RULE_functionReturnType = 35;
	public static readonly RULE_typeAlias = 36;
	public static readonly RULE_struct_ = 37;
	public static readonly RULE_structStruct = 38;
	public static readonly RULE_tupleStruct = 39;
	public static readonly RULE_structFields = 40;
	public static readonly RULE_structField = 41;
	public static readonly RULE_tupleFields = 42;
	public static readonly RULE_tupleField = 43;
	public static readonly RULE_enumeration = 44;
	public static readonly RULE_enumItems = 45;
	public static readonly RULE_enumItem = 46;
	public static readonly RULE_enumItemTuple = 47;
	public static readonly RULE_enumItemStruct = 48;
	public static readonly RULE_enumItemDiscriminant = 49;
	public static readonly RULE_union_ = 50;
	public static readonly RULE_constantItem = 51;
	public static readonly RULE_staticItem = 52;
	public static readonly RULE_trait_ = 53;
	public static readonly RULE_implementation = 54;
	public static readonly RULE_inherentImpl = 55;
	public static readonly RULE_traitImpl = 56;
	public static readonly RULE_externBlock = 57;
	public static readonly RULE_externalItem = 58;
	public static readonly RULE_genericParams = 59;
	public static readonly RULE_genericParam = 60;
	public static readonly RULE_lifetimeParam = 61;
	public static readonly RULE_typeParam = 62;
	public static readonly RULE_constParam = 63;
	public static readonly RULE_whereClause = 64;
	public static readonly RULE_whereClauseItem = 65;
	public static readonly RULE_lifetimeWhereClauseItem = 66;
	public static readonly RULE_typeBoundWhereClauseItem = 67;
	public static readonly RULE_forLifetimes = 68;
	public static readonly RULE_associatedItem = 69;
	public static readonly RULE_innerAttribute = 70;
	public static readonly RULE_outerAttribute = 71;
	public static readonly RULE_attr = 72;
	public static readonly RULE_attrInput = 73;
	public static readonly RULE_statement = 74;
	public static readonly RULE_letStatement = 75;
	public static readonly RULE_expressionStatement = 76;
	public static readonly RULE_expression = 77;
	public static readonly RULE_comparisonOperator = 78;
	public static readonly RULE_compoundAssignOperator = 79;
	public static readonly RULE_expressionWithBlock = 80;
	public static readonly RULE_literalExpression = 81;
	public static readonly RULE_pathExpression = 82;
	public static readonly RULE_blockExpression = 83;
	public static readonly RULE_statements = 84;
	public static readonly RULE_asyncBlockExpression = 85;
	public static readonly RULE_unsafeBlockExpression = 86;
	public static readonly RULE_arrayElements = 87;
	public static readonly RULE_tupleElements = 88;
	public static readonly RULE_tupleIndex = 89;
	public static readonly RULE_structExpression = 90;
	public static readonly RULE_structExprStruct = 91;
	public static readonly RULE_structExprFields = 92;
	public static readonly RULE_structExprField = 93;
	public static readonly RULE_structBase = 94;
	public static readonly RULE_structExprTuple = 95;
	public static readonly RULE_structExprUnit = 96;
	public static readonly RULE_enumerationVariantExpression = 97;
	public static readonly RULE_enumExprStruct = 98;
	public static readonly RULE_enumExprFields = 99;
	public static readonly RULE_enumExprField = 100;
	public static readonly RULE_enumExprTuple = 101;
	public static readonly RULE_enumExprFieldless = 102;
	public static readonly RULE_callParams = 103;
	public static readonly RULE_closureExpression = 104;
	public static readonly RULE_closureParameters = 105;
	public static readonly RULE_closureParam = 106;
	public static readonly RULE_loopExpression = 107;
	public static readonly RULE_infiniteLoopExpression = 108;
	public static readonly RULE_predicateLoopExpression = 109;
	public static readonly RULE_predicatePatternLoopExpression = 110;
	public static readonly RULE_iteratorLoopExpression = 111;
	public static readonly RULE_loopLabel = 112;
	public static readonly RULE_ifExpression = 113;
	public static readonly RULE_ifLetExpression = 114;
	public static readonly RULE_matchExpression = 115;
	public static readonly RULE_matchArms = 116;
	public static readonly RULE_matchArmExpression = 117;
	public static readonly RULE_matchArm = 118;
	public static readonly RULE_matchArmGuard = 119;
	public static readonly RULE_pattern = 120;
	public static readonly RULE_patternNoTopAlt = 121;
	public static readonly RULE_patternWithoutRange = 122;
	public static readonly RULE_literalPattern = 123;
	public static readonly RULE_identifierPattern = 124;
	public static readonly RULE_wildcardPattern = 125;
	public static readonly RULE_restPattern = 126;
	public static readonly RULE_rangePattern = 127;
	public static readonly RULE_rangePatternBound = 128;
	public static readonly RULE_referencePattern = 129;
	public static readonly RULE_structPattern = 130;
	public static readonly RULE_structPatternElements = 131;
	public static readonly RULE_structPatternFields = 132;
	public static readonly RULE_structPatternField = 133;
	public static readonly RULE_structPatternEtCetera = 134;
	public static readonly RULE_tupleStructPattern = 135;
	public static readonly RULE_tupleStructItems = 136;
	public static readonly RULE_tuplePattern = 137;
	public static readonly RULE_tuplePatternItems = 138;
	public static readonly RULE_groupedPattern = 139;
	public static readonly RULE_slicePattern = 140;
	public static readonly RULE_slicePatternItems = 141;
	public static readonly RULE_pathPattern = 142;
	public static readonly RULE_type_ = 143;
	public static readonly RULE_typeNoBounds = 144;
	public static readonly RULE_parenthesizedType = 145;
	public static readonly RULE_neverType = 146;
	public static readonly RULE_tupleType = 147;
	public static readonly RULE_arrayType = 148;
	public static readonly RULE_sliceType = 149;
	public static readonly RULE_referenceType = 150;
	public static readonly RULE_rawPointerType = 151;
	public static readonly RULE_bareFunctionType = 152;
	public static readonly RULE_functionTypeQualifiers = 153;
	public static readonly RULE_bareFunctionReturnType = 154;
	public static readonly RULE_functionParametersMaybeNamedVariadic = 155;
	public static readonly RULE_maybeNamedFunctionParameters = 156;
	public static readonly RULE_maybeNamedParam = 157;
	public static readonly RULE_maybeNamedFunctionParametersVariadic = 158;
	public static readonly RULE_traitObjectType = 159;
	public static readonly RULE_traitObjectTypeOneBound = 160;
	public static readonly RULE_implTraitType = 161;
	public static readonly RULE_implTraitTypeOneBound = 162;
	public static readonly RULE_inferredType = 163;
	public static readonly RULE_typeParamBounds = 164;
	public static readonly RULE_typeParamBound = 165;
	public static readonly RULE_traitBound = 166;
	public static readonly RULE_lifetimeBounds = 167;
	public static readonly RULE_lifetime = 168;
	public static readonly RULE_simplePath = 169;
	public static readonly RULE_simplePathSegment = 170;
	public static readonly RULE_pathInExpression = 171;
	public static readonly RULE_pathExprSegment = 172;
	public static readonly RULE_pathIdentSegment = 173;
	public static readonly RULE_genericArgs = 174;
	public static readonly RULE_genericArg = 175;
	public static readonly RULE_genericArgsConst = 176;
	public static readonly RULE_genericArgsLifetimes = 177;
	public static readonly RULE_genericArgsTypes = 178;
	public static readonly RULE_genericArgsBindings = 179;
	public static readonly RULE_genericArgsBinding = 180;
	public static readonly RULE_qualifiedPathInExpression = 181;
	public static readonly RULE_qualifiedPathType = 182;
	public static readonly RULE_qualifiedPathInType = 183;
	public static readonly RULE_typePath = 184;
	public static readonly RULE_typePathSegment = 185;
	public static readonly RULE_typePathFn = 186;
	public static readonly RULE_typePathInputs = 187;
	public static readonly RULE_visibility = 188;
	public static readonly RULE_identifier = 189;
	public static readonly RULE_keyword = 190;
	public static readonly RULE_macroIdentifierLikeToken = 191;
	public static readonly RULE_macroLiteralToken = 192;
	public static readonly RULE_macroPunctuationToken = 193;
	public static readonly RULE_shl = 194;
	public static readonly RULE_shr = 195;
	public static readonly literalNames: (string | null)[] = [ null, "'as'", 
                                                            "'break'", "'const'", 
                                                            "'continue'", 
                                                            "'crate'", "'else'", 
                                                            "'enum'", "'extern'", 
                                                            "'false'", "'fn'", 
                                                            "'for'", "'if'", 
                                                            "'impl'", "'in'", 
                                                            "'let'", "'loop'", 
                                                            "'match'", "'mod'", 
                                                            "'move'", "'mut'", 
                                                            "'pub'", "'ref'", 
                                                            "'return'", 
                                                            "'self'", "'Self'", 
                                                            "'static'", 
                                                            "'struct'", 
                                                            "'super'", "'trait'", 
                                                            "'true'", "'type'", 
                                                            "'unsafe'", 
                                                            "'use'", "'where'", 
                                                            "'while'", "'async'", 
                                                            "'await'", "'dyn'", 
                                                            "'abstract'", 
                                                            "'become'", 
                                                            "'box'", "'do'", 
                                                            "'final'", "'macro'", 
                                                            "'override'", 
                                                            "'priv'", "'typeof'", 
                                                            "'unsized'", 
                                                            "'virtual'", 
                                                            "'yield'", "'try'", 
                                                            "'union'", "''static'", 
                                                            "'macro_rules'", 
                                                            "''_'", "'$crate'", 
                                                            null, null, 
                                                            null, null, 
                                                            null, null, 
                                                            null, null, 
                                                            null, null, 
                                                            null, null, 
                                                            null, null, 
                                                            null, null, 
                                                            null, null, 
                                                            null, null, 
                                                            null, null, 
                                                            null, null, 
                                                            "'+'", "'-'", 
                                                            "'*'", "'/'", 
                                                            "'%'", "'^'", 
                                                            "'!'", "'&'", 
                                                            "'|'", "'&&'", 
                                                            "'||'", "'+='", 
                                                            "'-='", "'*='", 
                                                            "'/='", "'%='", 
                                                            "'^='", "'&='", 
                                                            "'|='", "'<<='", 
                                                            "'>>='", "'='", 
                                                            "'=='", "'!='", 
                                                            "'>'", "'<'", 
                                                            "'>='", "'<='", 
                                                            "'@'", "'_'", 
                                                            "'.'", "'..'", 
                                                            "'...'", "'..='", 
                                                            "','", "';'", 
                                                            "':'", "'::'", 
                                                            "'->'", "'=>'", 
                                                            "'#'", "'$'", 
                                                            "'?'", "'{'", 
                                                            "'}'", "'['", 
                                                            "']'", "'('", 
                                                            "')'" ];
	public static readonly symbolicNames: (string | null)[] = [ null, "KW_AS", 
                                                             "KW_BREAK", 
                                                             "KW_CONST", 
                                                             "KW_CONTINUE", 
                                                             "KW_CRATE", 
                                                             "KW_ELSE", 
                                                             "KW_ENUM", 
                                                             "KW_EXTERN", 
                                                             "KW_FALSE", 
                                                             "KW_FN", "KW_FOR", 
                                                             "KW_IF", "KW_IMPL", 
                                                             "KW_IN", "KW_LET", 
                                                             "KW_LOOP", 
                                                             "KW_MATCH", 
                                                             "KW_MOD", "KW_MOVE", 
                                                             "KW_MUT", "KW_PUB", 
                                                             "KW_REF", "KW_RETURN", 
                                                             "KW_SELFVALUE", 
                                                             "KW_SELFTYPE", 
                                                             "KW_STATIC", 
                                                             "KW_STRUCT", 
                                                             "KW_SUPER", 
                                                             "KW_TRAIT", 
                                                             "KW_TRUE", 
                                                             "KW_TYPE", 
                                                             "KW_UNSAFE", 
                                                             "KW_USE", "KW_WHERE", 
                                                             "KW_WHILE", 
                                                             "KW_ASYNC", 
                                                             "KW_AWAIT", 
                                                             "KW_DYN", "KW_ABSTRACT", 
                                                             "KW_BECOME", 
                                                             "KW_BOX", "KW_DO", 
                                                             "KW_FINAL", 
                                                             "KW_MACRO", 
                                                             "KW_OVERRIDE", 
                                                             "KW_PRIV", 
                                                             "KW_TYPEOF", 
                                                             "KW_UNSIZED", 
                                                             "KW_VIRTUAL", 
                                                             "KW_YIELD", 
                                                             "KW_TRY", "KW_UNION", 
                                                             "KW_STATICLIFETIME", 
                                                             "KW_MACRORULES", 
                                                             "KW_UNDERLINELIFETIME", 
                                                             "KW_DOLLARCRATE", 
                                                             "NON_KEYWORD_IDENTIFIER", 
                                                             "RAW_IDENTIFIER", 
                                                             "LINE_COMMENT", 
                                                             "BLOCK_COMMENT", 
                                                             "INNER_LINE_DOC", 
                                                             "INNER_BLOCK_DOC", 
                                                             "OUTER_LINE_DOC", 
                                                             "OUTER_BLOCK_DOC", 
                                                             "BLOCK_COMMENT_OR_DOC", 
                                                             "WHITESPACE", 
                                                             "NEWLINE", 
                                                             "CHAR_LITERAL", 
                                                             "STRING_LITERAL", 
                                                             "RAW_STRING_LITERAL", 
                                                             "BYTE_LITERAL", 
                                                             "BYTE_STRING_LITERAL", 
                                                             "RAW_BYTE_STRING_LITERAL", 
                                                             "INTEGER_LITERAL", 
                                                             "DEC_LITERAL", 
                                                             "HEX_LITERAL", 
                                                             "OCT_LITERAL", 
                                                             "BIN_LITERAL", 
                                                             "FLOAT_LITERAL", 
                                                             "LIFETIME_OR_LABEL", 
                                                             "PLUS", "MINUS", 
                                                             "STAR", "SLASH", 
                                                             "PERCENT", 
                                                             "CARET", "NOT", 
                                                             "AND", "OR", 
                                                             "ANDAND", "OROR", 
                                                             "PLUSEQ", "MINUSEQ", 
                                                             "STAREQ", "SLASHEQ", 
                                                             "PERCENTEQ", 
                                                             "CARETEQ", 
                                                             "ANDEQ", "OREQ", 
                                                             "SHLEQ", "SHREQ", 
                                                             "EQ", "EQEQ", 
                                                             "NE", "GT", 
                                                             "LT", "GE", 
                                                             "LE", "AT", 
                                                             "UNDERSCORE", 
                                                             "DOT", "DOTDOT", 
                                                             "DOTDOTDOT", 
                                                             "DOTDOTEQ", 
                                                             "COMMA", "SEMI", 
                                                             "COLON", "PATHSEP", 
                                                             "RARROW", "FATARROW", 
                                                             "POUND", "DOLLAR", 
                                                             "QUESTION", 
                                                             "LCURLYBRACE", 
                                                             "RCURLYBRACE", 
                                                             "LSQUAREBRACKET", 
                                                             "RSQUAREBRACKET", 
                                                             "LPAREN", "RPAREN" ];
	// tslint:disable:no-trailing-whitespace
	public static readonly ruleNames: string[] = [
		"crate", "macroInvocation", "delimTokenTree", "tokenTree", "tokenTreeToken", 
		"macroInvocationSemi", "macroRulesDefinition", "macroRulesDef", "macroRules", 
		"macroRule", "macroMatcher", "macroMatch", "macroMatchToken", "macroFragSpec", 
		"macroRepSep", "macroRepOp", "macroTranscriber", "item", "visItem", "macroItem", 
		"module", "externCrate", "crateRef", "asClause", "useDeclaration", "useTree", 
		"function_", "functionQualifiers", "abi", "functionParameters", "selfParam", 
		"shorthandSelf", "typedSelf", "functionParam", "functionParamPattern", 
		"functionReturnType", "typeAlias", "struct_", "structStruct", "tupleStruct", 
		"structFields", "structField", "tupleFields", "tupleField", "enumeration", 
		"enumItems", "enumItem", "enumItemTuple", "enumItemStruct", "enumItemDiscriminant", 
		"union_", "constantItem", "staticItem", "trait_", "implementation", "inherentImpl", 
		"traitImpl", "externBlock", "externalItem", "genericParams", "genericParam", 
		"lifetimeParam", "typeParam", "constParam", "whereClause", "whereClauseItem", 
		"lifetimeWhereClauseItem", "typeBoundWhereClauseItem", "forLifetimes", 
		"associatedItem", "innerAttribute", "outerAttribute", "attr", "attrInput", 
		"statement", "letStatement", "expressionStatement", "expression", "comparisonOperator", 
		"compoundAssignOperator", "expressionWithBlock", "literalExpression", 
		"pathExpression", "blockExpression", "statements", "asyncBlockExpression", 
		"unsafeBlockExpression", "arrayElements", "tupleElements", "tupleIndex", 
		"structExpression", "structExprStruct", "structExprFields", "structExprField", 
		"structBase", "structExprTuple", "structExprUnit", "enumerationVariantExpression", 
		"enumExprStruct", "enumExprFields", "enumExprField", "enumExprTuple", 
		"enumExprFieldless", "callParams", "closureExpression", "closureParameters", 
		"closureParam", "loopExpression", "infiniteLoopExpression", "predicateLoopExpression", 
		"predicatePatternLoopExpression", "iteratorLoopExpression", "loopLabel", 
		"ifExpression", "ifLetExpression", "matchExpression", "matchArms", "matchArmExpression", 
		"matchArm", "matchArmGuard", "pattern", "patternNoTopAlt", "patternWithoutRange", 
		"literalPattern", "identifierPattern", "wildcardPattern", "restPattern", 
		"rangePattern", "rangePatternBound", "referencePattern", "structPattern", 
		"structPatternElements", "structPatternFields", "structPatternField", 
		"structPatternEtCetera", "tupleStructPattern", "tupleStructItems", "tuplePattern", 
		"tuplePatternItems", "groupedPattern", "slicePattern", "slicePatternItems", 
		"pathPattern", "type_", "typeNoBounds", "parenthesizedType", "neverType", 
		"tupleType", "arrayType", "sliceType", "referenceType", "rawPointerType", 
		"bareFunctionType", "functionTypeQualifiers", "bareFunctionReturnType", 
		"functionParametersMaybeNamedVariadic", "maybeNamedFunctionParameters", 
		"maybeNamedParam", "maybeNamedFunctionParametersVariadic", "traitObjectType", 
		"traitObjectTypeOneBound", "implTraitType", "implTraitTypeOneBound", "inferredType", 
		"typeParamBounds", "typeParamBound", "traitBound", "lifetimeBounds", "lifetime", 
		"simplePath", "simplePathSegment", "pathInExpression", "pathExprSegment", 
		"pathIdentSegment", "genericArgs", "genericArg", "genericArgsConst", "genericArgsLifetimes", 
		"genericArgsTypes", "genericArgsBindings", "genericArgsBinding", "qualifiedPathInExpression", 
		"qualifiedPathType", "qualifiedPathInType", "typePath", "typePathSegment", 
		"typePathFn", "typePathInputs", "visibility", "identifier", "keyword", 
		"macroIdentifierLikeToken", "macroLiteralToken", "macroPunctuationToken", 
		"shl", "shr",
	];
	public get grammarFileName(): string { return "RustParser.g4"; }
	public get literalNames(): (string | null)[] { return RustParser.literalNames; }
	public get symbolicNames(): (string | null)[] { return RustParser.symbolicNames; }
	public get ruleNames(): string[] { return RustParser.ruleNames; }
	public get serializedATN(): number[] { return RustParser._serializedATN; }

	protected createFailedPredicateException(predicate?: string, message?: string): FailedPredicateException {
		return new FailedPredicateException(this, predicate, message);
	}

	constructor(input: TokenStream) {
		super(input);
		this._interp = new ParserATNSimulator(this, RustParser._ATN, RustParser.DecisionsToDFA, new PredictionContextCache());
	}
	// @RuleVersion(0)
	public crate(): CrateContext {
		let localctx: CrateContext = new CrateContext(this, this._ctx, this.state);
		this.enterRule(localctx, 0, RustParser.RULE_crate);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 395;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 0, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 392;
					this.innerAttribute();
					}
					}
				}
				this.state = 397;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 0, this._ctx);
			}
			this.state = 401;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 3173262760) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 122683411) !== 0) || _la===118 || _la===121) {
				{
				{
				this.state = 398;
				this.item();
				}
				}
				this.state = 403;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 404;
			this.match(RustParser.EOF);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroInvocation(): MacroInvocationContext {
		let localctx: MacroInvocationContext = new MacroInvocationContext(this, this._ctx, this.state);
		this.enterRule(localctx, 2, RustParser.RULE_macroInvocation);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 406;
			this.simplePath();
			this.state = 407;
			this.match(RustParser.NOT);
			this.state = 408;
			this.delimTokenTree();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public delimTokenTree(): DelimTokenTreeContext {
		let localctx: DelimTokenTreeContext = new DelimTokenTreeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 4, RustParser.RULE_delimTokenTree);
		let _la: number;
		try {
			this.state = 434;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 128:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 410;
				this.match(RustParser.LPAREN);
				this.state = 414;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967294) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 134217727) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 4294965375) !== 0) || ((((_la - 100)) & ~0x1F) === 0 && ((1 << (_la - 100)) & 369098751) !== 0)) {
					{
					{
					this.state = 411;
					this.tokenTree();
					}
					}
					this.state = 416;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				}
				this.state = 417;
				this.match(RustParser.RPAREN);
				}
				break;
			case 126:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 418;
				this.match(RustParser.LSQUAREBRACKET);
				this.state = 422;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967294) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 134217727) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 4294965375) !== 0) || ((((_la - 100)) & ~0x1F) === 0 && ((1 << (_la - 100)) & 369098751) !== 0)) {
					{
					{
					this.state = 419;
					this.tokenTree();
					}
					}
					this.state = 424;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				}
				this.state = 425;
				this.match(RustParser.RSQUAREBRACKET);
				}
				break;
			case 124:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 426;
				this.match(RustParser.LCURLYBRACE);
				this.state = 430;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967294) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 134217727) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 4294965375) !== 0) || ((((_la - 100)) & ~0x1F) === 0 && ((1 << (_la - 100)) & 369098751) !== 0)) {
					{
					{
					this.state = 427;
					this.tokenTree();
					}
					}
					this.state = 432;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				}
				this.state = 433;
				this.match(RustParser.RCURLYBRACE);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public tokenTree(): TokenTreeContext {
		let localctx: TokenTreeContext = new TokenTreeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 6, RustParser.RULE_tokenTree);
		try {
			let _alt: number;
			this.state = 442;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5:
			case 6:
			case 7:
			case 8:
			case 9:
			case 10:
			case 11:
			case 12:
			case 13:
			case 14:
			case 15:
			case 16:
			case 17:
			case 18:
			case 19:
			case 20:
			case 21:
			case 22:
			case 23:
			case 24:
			case 25:
			case 26:
			case 27:
			case 28:
			case 29:
			case 30:
			case 31:
			case 32:
			case 33:
			case 34:
			case 35:
			case 36:
			case 37:
			case 38:
			case 39:
			case 40:
			case 41:
			case 42:
			case 43:
			case 44:
			case 45:
			case 46:
			case 47:
			case 48:
			case 49:
			case 50:
			case 51:
			case 52:
			case 53:
			case 54:
			case 55:
			case 56:
			case 57:
			case 58:
			case 68:
			case 69:
			case 70:
			case 71:
			case 72:
			case 73:
			case 74:
			case 79:
			case 80:
			case 81:
			case 82:
			case 83:
			case 84:
			case 85:
			case 86:
			case 87:
			case 88:
			case 89:
			case 90:
			case 91:
			case 92:
			case 93:
			case 94:
			case 95:
			case 96:
			case 97:
			case 98:
			case 99:
			case 100:
			case 101:
			case 102:
			case 103:
			case 104:
			case 105:
			case 106:
			case 107:
			case 108:
			case 109:
			case 110:
			case 111:
			case 112:
			case 113:
			case 114:
			case 115:
			case 116:
			case 117:
			case 118:
			case 119:
			case 120:
			case 121:
			case 122:
			case 123:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 437;
				this._errHandler.sync(this);
				_alt = 1;
				do {
					switch (_alt) {
					case 1:
						{
						{
						this.state = 436;
						this.tokenTreeToken();
						}
						}
						break;
					default:
						throw new NoViableAltException(this);
					}
					this.state = 439;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 6, this._ctx);
				} while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER);
				}
				break;
			case 124:
			case 126:
			case 128:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 441;
				this.delimTokenTree();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public tokenTreeToken(): TokenTreeTokenContext {
		let localctx: TokenTreeTokenContext = new TokenTreeTokenContext(this, this._ctx, this.state);
		this.enterRule(localctx, 8, RustParser.RULE_tokenTreeToken);
		try {
			this.state = 449;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 8, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 444;
				this.macroIdentifierLikeToken();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 445;
				this.macroLiteralToken();
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 446;
				this.macroPunctuationToken();
				}
				break;
			case 4:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 447;
				this.macroRepOp();
				}
				break;
			case 5:
				this.enterOuterAlt(localctx, 5);
				{
				this.state = 448;
				this.match(RustParser.DOLLAR);
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroInvocationSemi(): MacroInvocationSemiContext {
		let localctx: MacroInvocationSemiContext = new MacroInvocationSemiContext(this, this._ctx, this.state);
		this.enterRule(localctx, 10, RustParser.RULE_macroInvocationSemi);
		let _la: number;
		try {
			this.state = 486;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 12, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 451;
				this.simplePath();
				this.state = 452;
				this.match(RustParser.NOT);
				this.state = 453;
				this.match(RustParser.LPAREN);
				this.state = 457;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967294) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 134217727) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 4294965375) !== 0) || ((((_la - 100)) & ~0x1F) === 0 && ((1 << (_la - 100)) & 369098751) !== 0)) {
					{
					{
					this.state = 454;
					this.tokenTree();
					}
					}
					this.state = 459;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				}
				this.state = 460;
				this.match(RustParser.RPAREN);
				this.state = 461;
				this.match(RustParser.SEMI);
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 463;
				this.simplePath();
				this.state = 464;
				this.match(RustParser.NOT);
				this.state = 465;
				this.match(RustParser.LSQUAREBRACKET);
				this.state = 469;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967294) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 134217727) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 4294965375) !== 0) || ((((_la - 100)) & ~0x1F) === 0 && ((1 << (_la - 100)) & 369098751) !== 0)) {
					{
					{
					this.state = 466;
					this.tokenTree();
					}
					}
					this.state = 471;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				}
				this.state = 472;
				this.match(RustParser.RSQUAREBRACKET);
				this.state = 473;
				this.match(RustParser.SEMI);
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 475;
				this.simplePath();
				this.state = 476;
				this.match(RustParser.NOT);
				this.state = 477;
				this.match(RustParser.LCURLYBRACE);
				this.state = 481;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967294) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 134217727) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 4294965375) !== 0) || ((((_la - 100)) & ~0x1F) === 0 && ((1 << (_la - 100)) & 369098751) !== 0)) {
					{
					{
					this.state = 478;
					this.tokenTree();
					}
					}
					this.state = 483;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				}
				this.state = 484;
				this.match(RustParser.RCURLYBRACE);
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroRulesDefinition(): MacroRulesDefinitionContext {
		let localctx: MacroRulesDefinitionContext = new MacroRulesDefinitionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 12, RustParser.RULE_macroRulesDefinition);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 488;
			this.match(RustParser.KW_MACRORULES);
			this.state = 489;
			this.match(RustParser.NOT);
			this.state = 490;
			this.identifier();
			this.state = 491;
			this.macroRulesDef();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroRulesDef(): MacroRulesDefContext {
		let localctx: MacroRulesDefContext = new MacroRulesDefContext(this, this._ctx, this.state);
		this.enterRule(localctx, 14, RustParser.RULE_macroRulesDef);
		try {
			this.state = 507;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 128:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 493;
				this.match(RustParser.LPAREN);
				this.state = 494;
				this.macroRules();
				this.state = 495;
				this.match(RustParser.RPAREN);
				this.state = 496;
				this.match(RustParser.SEMI);
				}
				break;
			case 126:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 498;
				this.match(RustParser.LSQUAREBRACKET);
				this.state = 499;
				this.macroRules();
				this.state = 500;
				this.match(RustParser.RSQUAREBRACKET);
				this.state = 501;
				this.match(RustParser.SEMI);
				}
				break;
			case 124:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 503;
				this.match(RustParser.LCURLYBRACE);
				this.state = 504;
				this.macroRules();
				this.state = 505;
				this.match(RustParser.RCURLYBRACE);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroRules(): MacroRulesContext {
		let localctx: MacroRulesContext = new MacroRulesContext(this, this._ctx, this.state);
		this.enterRule(localctx, 16, RustParser.RULE_macroRules);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 509;
			this.macroRule();
			this.state = 514;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 14, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 510;
					this.match(RustParser.SEMI);
					this.state = 511;
					this.macroRule();
					}
					}
				}
				this.state = 516;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 14, this._ctx);
			}
			this.state = 518;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===116) {
				{
				this.state = 517;
				this.match(RustParser.SEMI);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroRule(): MacroRuleContext {
		let localctx: MacroRuleContext = new MacroRuleContext(this, this._ctx, this.state);
		this.enterRule(localctx, 18, RustParser.RULE_macroRule);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 520;
			this.macroMatcher();
			this.state = 521;
			this.match(RustParser.FATARROW);
			this.state = 522;
			this.macroTranscriber();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroMatcher(): MacroMatcherContext {
		let localctx: MacroMatcherContext = new MacroMatcherContext(this, this._ctx, this.state);
		this.enterRule(localctx, 20, RustParser.RULE_macroMatcher);
		let _la: number;
		try {
			this.state = 548;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 128:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 524;
				this.match(RustParser.LPAREN);
				this.state = 528;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967294) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 134217727) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 4294965375) !== 0) || ((((_la - 100)) & ~0x1F) === 0 && ((1 << (_la - 100)) & 369098751) !== 0)) {
					{
					{
					this.state = 525;
					this.macroMatch();
					}
					}
					this.state = 530;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				}
				this.state = 531;
				this.match(RustParser.RPAREN);
				}
				break;
			case 126:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 532;
				this.match(RustParser.LSQUAREBRACKET);
				this.state = 536;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967294) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 134217727) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 4294965375) !== 0) || ((((_la - 100)) & ~0x1F) === 0 && ((1 << (_la - 100)) & 369098751) !== 0)) {
					{
					{
					this.state = 533;
					this.macroMatch();
					}
					}
					this.state = 538;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				}
				this.state = 539;
				this.match(RustParser.RSQUAREBRACKET);
				}
				break;
			case 124:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 540;
				this.match(RustParser.LCURLYBRACE);
				this.state = 544;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967294) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 134217727) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 4294965375) !== 0) || ((((_la - 100)) & ~0x1F) === 0 && ((1 << (_la - 100)) & 369098751) !== 0)) {
					{
					{
					this.state = 541;
					this.macroMatch();
					}
					}
					this.state = 546;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				}
				this.state = 547;
				this.match(RustParser.RCURLYBRACE);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroMatch(): MacroMatchContext {
		let localctx: MacroMatchContext = new MacroMatchContext(this, this._ctx, this.state);
		this.enterRule(localctx, 22, RustParser.RULE_macroMatch);
		let _la: number;
		try {
			let _alt: number;
			this.state = 576;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 24, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 551;
				this._errHandler.sync(this);
				_alt = 1;
				do {
					switch (_alt) {
					case 1:
						{
						{
						this.state = 550;
						this.macroMatchToken();
						}
						}
						break;
					default:
						throw new NoViableAltException(this);
					}
					this.state = 553;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 20, this._ctx);
				} while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER);
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 555;
				this.macroMatcher();
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 556;
				this.match(RustParser.DOLLAR);
				this.state = 559;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 54:
				case 57:
				case 58:
					{
					this.state = 557;
					this.identifier();
					}
					break;
				case 24:
					{
					this.state = 558;
					this.match(RustParser.KW_SELFVALUE);
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				this.state = 561;
				this.match(RustParser.COLON);
				this.state = 562;
				this.macroFragSpec();
				}
				break;
			case 4:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 563;
				this.match(RustParser.DOLLAR);
				this.state = 564;
				this.match(RustParser.LPAREN);
				this.state = 566;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				do {
					{
					{
					this.state = 565;
					this.macroMatch();
					}
					}
					this.state = 568;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				} while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967294) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 134217727) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 4294965375) !== 0) || ((((_la - 100)) & ~0x1F) === 0 && ((1 << (_la - 100)) & 369098751) !== 0));
				this.state = 570;
				this.match(RustParser.RPAREN);
				this.state = 572;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967294) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 134217727) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 4294924415) !== 0) || ((((_la - 100)) & ~0x1F) === 0 && ((1 << (_la - 100)) & 8388607) !== 0)) {
					{
					this.state = 571;
					this.macroRepSep();
					}
				}

				this.state = 574;
				this.macroRepOp();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroMatchToken(): MacroMatchTokenContext {
		let localctx: MacroMatchTokenContext = new MacroMatchTokenContext(this, this._ctx, this.state);
		this.enterRule(localctx, 24, RustParser.RULE_macroMatchToken);
		try {
			this.state = 582;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 25, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 578;
				this.macroIdentifierLikeToken();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 579;
				this.macroLiteralToken();
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 580;
				this.macroPunctuationToken();
				}
				break;
			case 4:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 581;
				this.macroRepOp();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroFragSpec(): MacroFragSpecContext {
		let localctx: MacroFragSpecContext = new MacroFragSpecContext(this, this._ctx, this.state);
		this.enterRule(localctx, 26, RustParser.RULE_macroFragSpec);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 584;
			this.identifier();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroRepSep(): MacroRepSepContext {
		let localctx: MacroRepSepContext = new MacroRepSepContext(this, this._ctx, this.state);
		this.enterRule(localctx, 28, RustParser.RULE_macroRepSep);
		try {
			this.state = 590;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 26, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 586;
				this.macroIdentifierLikeToken();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 587;
				this.macroLiteralToken();
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 588;
				this.macroPunctuationToken();
				}
				break;
			case 4:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 589;
				this.match(RustParser.DOLLAR);
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroRepOp(): MacroRepOpContext {
		let localctx: MacroRepOpContext = new MacroRepOpContext(this, this._ctx, this.state);
		this.enterRule(localctx, 30, RustParser.RULE_macroRepOp);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 592;
			_la = this._input.LA(1);
			if(!(_la===81 || _la===83 || _la===123)) {
			this._errHandler.recoverInline(this);
			}
			else {
				this._errHandler.reportMatch(this);
			    this.consume();
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroTranscriber(): MacroTranscriberContext {
		let localctx: MacroTranscriberContext = new MacroTranscriberContext(this, this._ctx, this.state);
		this.enterRule(localctx, 32, RustParser.RULE_macroTranscriber);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 594;
			this.delimTokenTree();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public item(): ItemContext {
		let localctx: ItemContext = new ItemContext(this, this._ctx, this.state);
		this.enterRule(localctx, 34, RustParser.RULE_item);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 599;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 596;
				this.outerAttribute();
				}
				}
				this.state = 601;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 604;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 3:
			case 7:
			case 8:
			case 10:
			case 13:
			case 18:
			case 21:
			case 26:
			case 27:
			case 29:
			case 31:
			case 32:
			case 33:
			case 36:
			case 52:
				{
				this.state = 602;
				this.visItem();
				}
				break;
			case 5:
			case 24:
			case 28:
			case 54:
			case 56:
			case 57:
			case 58:
			case 118:
				{
				this.state = 603;
				this.macroItem();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public visItem(): VisItemContext {
		let localctx: VisItemContext = new VisItemContext(this, this._ctx, this.state);
		this.enterRule(localctx, 36, RustParser.RULE_visItem);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 607;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===21) {
				{
				this.state = 606;
				this.visibility();
				}
			}

			this.state = 622;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 30, this._ctx) ) {
			case 1:
				{
				this.state = 609;
				this.module_();
				}
				break;
			case 2:
				{
				this.state = 610;
				this.externCrate();
				}
				break;
			case 3:
				{
				this.state = 611;
				this.useDeclaration();
				}
				break;
			case 4:
				{
				this.state = 612;
				this.function_();
				}
				break;
			case 5:
				{
				this.state = 613;
				this.typeAlias();
				}
				break;
			case 6:
				{
				this.state = 614;
				this.struct_();
				}
				break;
			case 7:
				{
				this.state = 615;
				this.enumeration();
				}
				break;
			case 8:
				{
				this.state = 616;
				this.union_();
				}
				break;
			case 9:
				{
				this.state = 617;
				this.constantItem();
				}
				break;
			case 10:
				{
				this.state = 618;
				this.staticItem();
				}
				break;
			case 11:
				{
				this.state = 619;
				this.trait_();
				}
				break;
			case 12:
				{
				this.state = 620;
				this.implementation();
				}
				break;
			case 13:
				{
				this.state = 621;
				this.externBlock();
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroItem(): MacroItemContext {
		let localctx: MacroItemContext = new MacroItemContext(this, this._ctx, this.state);
		this.enterRule(localctx, 38, RustParser.RULE_macroItem);
		try {
			this.state = 626;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 31, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 624;
				this.macroInvocationSemi();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 625;
				this.macroRulesDefinition();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public module_(): ModuleContext {
		let localctx: ModuleContext = new ModuleContext(this, this._ctx, this.state);
		this.enterRule(localctx, 40, RustParser.RULE_module);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 629;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===32) {
				{
				this.state = 628;
				this.match(RustParser.KW_UNSAFE);
				}
			}

			this.state = 631;
			this.match(RustParser.KW_MOD);
			this.state = 632;
			this.identifier();
			this.state = 648;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 116:
				{
				this.state = 633;
				this.match(RustParser.SEMI);
				}
				break;
			case 124:
				{
				this.state = 634;
				this.match(RustParser.LCURLYBRACE);
				this.state = 638;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 33, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 635;
						this.innerAttribute();
						}
						}
					}
					this.state = 640;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 33, this._ctx);
				}
				this.state = 644;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 3173262760) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 122683411) !== 0) || _la===118 || _la===121) {
					{
					{
					this.state = 641;
					this.item();
					}
					}
					this.state = 646;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				}
				this.state = 647;
				this.match(RustParser.RCURLYBRACE);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public externCrate(): ExternCrateContext {
		let localctx: ExternCrateContext = new ExternCrateContext(this, this._ctx, this.state);
		this.enterRule(localctx, 42, RustParser.RULE_externCrate);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 650;
			this.match(RustParser.KW_EXTERN);
			this.state = 651;
			this.match(RustParser.KW_CRATE);
			this.state = 652;
			this.crateRef();
			this.state = 654;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===1) {
				{
				this.state = 653;
				this.asClause();
				}
			}

			this.state = 656;
			this.match(RustParser.SEMI);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public crateRef(): CrateRefContext {
		let localctx: CrateRefContext = new CrateRefContext(this, this._ctx, this.state);
		this.enterRule(localctx, 44, RustParser.RULE_crateRef);
		try {
			this.state = 660;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 54:
			case 57:
			case 58:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 658;
				this.identifier();
				}
				break;
			case 24:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 659;
				this.match(RustParser.KW_SELFVALUE);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public asClause(): AsClauseContext {
		let localctx: AsClauseContext = new AsClauseContext(this, this._ctx, this.state);
		this.enterRule(localctx, 46, RustParser.RULE_asClause);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 662;
			this.match(RustParser.KW_AS);
			this.state = 665;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 54:
			case 57:
			case 58:
				{
				this.state = 663;
				this.identifier();
				}
				break;
			case 110:
				{
				this.state = 664;
				this.match(RustParser.UNDERSCORE);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public useDeclaration(): UseDeclarationContext {
		let localctx: UseDeclarationContext = new UseDeclarationContext(this, this._ctx, this.state);
		this.enterRule(localctx, 48, RustParser.RULE_useDeclaration);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 667;
			this.match(RustParser.KW_USE);
			this.state = 668;
			this.useTree();
			this.state = 669;
			this.match(RustParser.SEMI);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public useTree(): UseTreeContext {
		let localctx: UseTreeContext = new UseTreeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 50, RustParser.RULE_useTree);
		let _la: number;
		try {
			let _alt: number;
			this.state = 703;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 47, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 675;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 285212704) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 29) !== 0) || _la===118) {
					{
					this.state = 672;
					this._errHandler.sync(this);
					switch ( this._interp.adaptivePredict(this._input, 39, this._ctx) ) {
					case 1:
						{
						this.state = 671;
						this.simplePath();
						}
						break;
					}
					this.state = 674;
					this.match(RustParser.PATHSEP);
					}
				}

				this.state = 693;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 83:
					{
					this.state = 677;
					this.match(RustParser.STAR);
					}
					break;
				case 124:
					{
					this.state = 678;
					this.match(RustParser.LCURLYBRACE);
					this.state = 690;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
					if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 285212704) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 536870941) !== 0) || _la===118 || _la===124) {
						{
						this.state = 679;
						this.useTree();
						this.state = 684;
						this._errHandler.sync(this);
						_alt = this._interp.adaptivePredict(this._input, 41, this._ctx);
						while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
							if (_alt === 1) {
								{
								{
								this.state = 680;
								this.match(RustParser.COMMA);
								this.state = 681;
								this.useTree();
								}
								}
							}
							this.state = 686;
							this._errHandler.sync(this);
							_alt = this._interp.adaptivePredict(this._input, 41, this._ctx);
						}
						this.state = 688;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if (_la===115) {
							{
							this.state = 687;
							this.match(RustParser.COMMA);
							}
						}

						}
					}

					this.state = 692;
					this.match(RustParser.RCURLYBRACE);
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 695;
				this.simplePath();
				this.state = 701;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===1) {
					{
					this.state = 696;
					this.match(RustParser.KW_AS);
					this.state = 699;
					this._errHandler.sync(this);
					switch (this._input.LA(1)) {
					case 54:
					case 57:
					case 58:
						{
						this.state = 697;
						this.identifier();
						}
						break;
					case 110:
						{
						this.state = 698;
						this.match(RustParser.UNDERSCORE);
						}
						break;
					default:
						throw new NoViableAltException(this);
					}
					}
				}

				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public function_(): Function_Context {
		let localctx: Function_Context = new Function_Context(this, this._ctx, this.state);
		this.enterRule(localctx, 52, RustParser.RULE_function_);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 705;
			this.functionQualifiers();
			this.state = 706;
			this.match(RustParser.KW_FN);
			this.state = 707;
			this.identifier();
			this.state = 709;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===106) {
				{
				this.state = 708;
				this.genericParams();
				}
			}

			this.state = 711;
			this.match(RustParser.LPAREN);
			this.state = 713;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1397763872) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 132120641) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 7919743) !== 0) || ((((_la - 106)) & ~0x1F) === 0 && ((1 << (_la - 106)) & 5411025) !== 0)) {
				{
				this.state = 712;
				this.functionParameters();
				}
			}

			this.state = 715;
			this.match(RustParser.RPAREN);
			this.state = 717;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===119) {
				{
				this.state = 716;
				this.functionReturnType();
				}
			}

			this.state = 720;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===34) {
				{
				this.state = 719;
				this.whereClause();
				}
			}

			this.state = 724;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 124:
				{
				this.state = 722;
				this.blockExpression();
				}
				break;
			case 116:
				{
				this.state = 723;
				this.match(RustParser.SEMI);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public functionQualifiers(): FunctionQualifiersContext {
		let localctx: FunctionQualifiersContext = new FunctionQualifiersContext(this, this._ctx, this.state);
		this.enterRule(localctx, 54, RustParser.RULE_functionQualifiers);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 727;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===3) {
				{
				this.state = 726;
				this.match(RustParser.KW_CONST);
				}
			}

			this.state = 730;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===36) {
				{
				this.state = 729;
				this.match(RustParser.KW_ASYNC);
				}
			}

			this.state = 733;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===32) {
				{
				this.state = 732;
				this.match(RustParser.KW_UNSAFE);
				}
			}

			this.state = 739;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===8) {
				{
				this.state = 735;
				this.match(RustParser.KW_EXTERN);
				this.state = 737;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===69 || _la===70) {
					{
					this.state = 736;
					this.abi();
					}
				}

				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public abi(): AbiContext {
		let localctx: AbiContext = new AbiContext(this, this._ctx, this.state);
		this.enterRule(localctx, 56, RustParser.RULE_abi);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 741;
			_la = this._input.LA(1);
			if(!(_la===69 || _la===70)) {
			this._errHandler.recoverInline(this);
			}
			else {
				this._errHandler.reportMatch(this);
			    this.consume();
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public functionParameters(): FunctionParametersContext {
		let localctx: FunctionParametersContext = new FunctionParametersContext(this, this._ctx, this.state);
		this.enterRule(localctx, 58, RustParser.RULE_functionParameters);
		let _la: number;
		try {
			let _alt: number;
			this.state = 763;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 62, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 743;
				this.selfParam();
				this.state = 745;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===115) {
					{
					this.state = 744;
					this.match(RustParser.COMMA);
					}
				}

				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 750;
				this._errHandler.sync(this);
				switch ( this._interp.adaptivePredict(this._input, 59, this._ctx) ) {
				case 1:
					{
					this.state = 747;
					this.selfParam();
					this.state = 748;
					this.match(RustParser.COMMA);
					}
					break;
				}
				this.state = 752;
				this.functionParam();
				this.state = 757;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 60, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 753;
						this.match(RustParser.COMMA);
						this.state = 754;
						this.functionParam();
						}
						}
					}
					this.state = 759;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 60, this._ctx);
				}
				this.state = 761;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===115) {
					{
					this.state = 760;
					this.match(RustParser.COMMA);
					}
				}

				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public selfParam(): SelfParamContext {
		let localctx: SelfParamContext = new SelfParamContext(this, this._ctx, this.state);
		this.enterRule(localctx, 60, RustParser.RULE_selfParam);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 768;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 765;
				this.outerAttribute();
				}
				}
				this.state = 770;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 773;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 64, this._ctx) ) {
			case 1:
				{
				this.state = 771;
				this.shorthandSelf();
				}
				break;
			case 2:
				{
				this.state = 772;
				this.typedSelf();
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public shorthandSelf(): ShorthandSelfContext {
		let localctx: ShorthandSelfContext = new ShorthandSelfContext(this, this._ctx, this.state);
		this.enterRule(localctx, 62, RustParser.RULE_shorthandSelf);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 779;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===88) {
				{
				this.state = 775;
				this.match(RustParser.AND);
				this.state = 777;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (((((_la - 53)) & ~0x1F) === 0 && ((1 << (_la - 53)) & 134217733) !== 0)) {
					{
					this.state = 776;
					this.lifetime();
					}
				}

				}
			}

			this.state = 782;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===20) {
				{
				this.state = 781;
				this.match(RustParser.KW_MUT);
				}
			}

			this.state = 784;
			this.match(RustParser.KW_SELFVALUE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public typedSelf(): TypedSelfContext {
		let localctx: TypedSelfContext = new TypedSelfContext(this, this._ctx, this.state);
		this.enterRule(localctx, 64, RustParser.RULE_typedSelf);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 787;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===20) {
				{
				this.state = 786;
				this.match(RustParser.KW_MUT);
				}
			}

			this.state = 789;
			this.match(RustParser.KW_SELFVALUE);
			this.state = 790;
			this.match(RustParser.COLON);
			this.state = 791;
			this.type_();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public functionParam(): FunctionParamContext {
		let localctx: FunctionParamContext = new FunctionParamContext(this, this._ctx, this.state);
		this.enterRule(localctx, 66, RustParser.RULE_functionParam);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 796;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 793;
				this.outerAttribute();
				}
				}
				this.state = 798;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 802;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 70, this._ctx) ) {
			case 1:
				{
				this.state = 799;
				this.functionParamPattern();
				}
				break;
			case 2:
				{
				this.state = 800;
				this.match(RustParser.DOTDOTDOT);
				}
				break;
			case 3:
				{
				this.state = 801;
				this.type_();
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public functionParamPattern(): FunctionParamPatternContext {
		let localctx: FunctionParamPatternContext = new FunctionParamPatternContext(this, this._ctx, this.state);
		this.enterRule(localctx, 68, RustParser.RULE_functionParamPattern);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 804;
			this.pattern();
			this.state = 805;
			this.match(RustParser.COLON);
			this.state = 808;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 5:
			case 8:
			case 10:
			case 11:
			case 13:
			case 24:
			case 25:
			case 28:
			case 32:
			case 38:
			case 53:
			case 54:
			case 55:
			case 56:
			case 57:
			case 58:
			case 80:
			case 83:
			case 87:
			case 88:
			case 90:
			case 106:
			case 110:
			case 118:
			case 123:
			case 126:
			case 128:
				{
				this.state = 806;
				this.type_();
				}
				break;
			case 113:
				{
				this.state = 807;
				this.match(RustParser.DOTDOTDOT);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public functionReturnType(): FunctionReturnTypeContext {
		let localctx: FunctionReturnTypeContext = new FunctionReturnTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 70, RustParser.RULE_functionReturnType);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 810;
			this.match(RustParser.RARROW);
			this.state = 811;
			this.type_();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public typeAlias(): TypeAliasContext {
		let localctx: TypeAliasContext = new TypeAliasContext(this, this._ctx, this.state);
		this.enterRule(localctx, 72, RustParser.RULE_typeAlias);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 813;
			this.match(RustParser.KW_TYPE);
			this.state = 814;
			this.identifier();
			this.state = 816;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===106) {
				{
				this.state = 815;
				this.genericParams();
				}
			}

			this.state = 819;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===34) {
				{
				this.state = 818;
				this.whereClause();
				}
			}

			this.state = 823;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===102) {
				{
				this.state = 821;
				this.match(RustParser.EQ);
				this.state = 822;
				this.type_();
				}
			}

			this.state = 825;
			this.match(RustParser.SEMI);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public struct_(): Struct_Context {
		let localctx: Struct_Context = new Struct_Context(this, this._ctx, this.state);
		this.enterRule(localctx, 74, RustParser.RULE_struct_);
		try {
			this.state = 829;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 75, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 827;
				this.structStruct();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 828;
				this.tupleStruct();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structStruct(): StructStructContext {
		let localctx: StructStructContext = new StructStructContext(this, this._ctx, this.state);
		this.enterRule(localctx, 76, RustParser.RULE_structStruct);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 831;
			this.match(RustParser.KW_STRUCT);
			this.state = 832;
			this.identifier();
			this.state = 834;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===106) {
				{
				this.state = 833;
				this.genericParams();
				}
			}

			this.state = 837;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===34) {
				{
				this.state = 836;
				this.whereClause();
				}
			}

			this.state = 845;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 124:
				{
				this.state = 839;
				this.match(RustParser.LCURLYBRACE);
				this.state = 841;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===21 || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 25) !== 0) || _la===121) {
					{
					this.state = 840;
					this.structFields();
					}
				}

				this.state = 843;
				this.match(RustParser.RCURLYBRACE);
				}
				break;
			case 116:
				{
				this.state = 844;
				this.match(RustParser.SEMI);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public tupleStruct(): TupleStructContext {
		let localctx: TupleStructContext = new TupleStructContext(this, this._ctx, this.state);
		this.enterRule(localctx, 78, RustParser.RULE_tupleStruct);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 847;
			this.match(RustParser.KW_STRUCT);
			this.state = 848;
			this.identifier();
			this.state = 850;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===106) {
				{
				this.state = 849;
				this.genericParams();
				}
			}

			this.state = 852;
			this.match(RustParser.LPAREN);
			this.state = 854;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 320875808) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 132120641) !== 0) || ((((_la - 80)) & ~0x1F) === 0 && ((1 << (_la - 80)) & 1140852105) !== 0) || ((((_la - 118)) & ~0x1F) === 0 && ((1 << (_la - 118)) & 1321) !== 0)) {
				{
				this.state = 853;
				this.tupleFields();
				}
			}

			this.state = 856;
			this.match(RustParser.RPAREN);
			this.state = 858;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===34) {
				{
				this.state = 857;
				this.whereClause();
				}
			}

			this.state = 860;
			this.match(RustParser.SEMI);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structFields(): StructFieldsContext {
		let localctx: StructFieldsContext = new StructFieldsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 80, RustParser.RULE_structFields);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 862;
			this.structField();
			this.state = 867;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 83, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 863;
					this.match(RustParser.COMMA);
					this.state = 864;
					this.structField();
					}
					}
				}
				this.state = 869;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 83, this._ctx);
			}
			this.state = 871;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===115) {
				{
				this.state = 870;
				this.match(RustParser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structField(): StructFieldContext {
		let localctx: StructFieldContext = new StructFieldContext(this, this._ctx, this.state);
		this.enterRule(localctx, 82, RustParser.RULE_structField);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 876;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 873;
				this.outerAttribute();
				}
				}
				this.state = 878;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 880;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===21) {
				{
				this.state = 879;
				this.visibility();
				}
			}

			this.state = 882;
			this.identifier();
			this.state = 883;
			this.match(RustParser.COLON);
			this.state = 884;
			this.type_();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public tupleFields(): TupleFieldsContext {
		let localctx: TupleFieldsContext = new TupleFieldsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 84, RustParser.RULE_tupleFields);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 886;
			this.tupleField();
			this.state = 891;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 87, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 887;
					this.match(RustParser.COMMA);
					this.state = 888;
					this.tupleField();
					}
					}
				}
				this.state = 893;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 87, this._ctx);
			}
			this.state = 895;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===115) {
				{
				this.state = 894;
				this.match(RustParser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public tupleField(): TupleFieldContext {
		let localctx: TupleFieldContext = new TupleFieldContext(this, this._ctx, this.state);
		this.enterRule(localctx, 86, RustParser.RULE_tupleField);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 900;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 897;
				this.outerAttribute();
				}
				}
				this.state = 902;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 904;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===21) {
				{
				this.state = 903;
				this.visibility();
				}
			}

			this.state = 906;
			this.type_();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public enumeration(): EnumerationContext {
		let localctx: EnumerationContext = new EnumerationContext(this, this._ctx, this.state);
		this.enterRule(localctx, 88, RustParser.RULE_enumeration);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 908;
			this.match(RustParser.KW_ENUM);
			this.state = 909;
			this.identifier();
			this.state = 911;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===106) {
				{
				this.state = 910;
				this.genericParams();
				}
			}

			this.state = 914;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===34) {
				{
				this.state = 913;
				this.whereClause();
				}
			}

			this.state = 916;
			this.match(RustParser.LCURLYBRACE);
			this.state = 918;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===21 || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 25) !== 0) || _la===121) {
				{
				this.state = 917;
				this.enumItems();
				}
			}

			this.state = 920;
			this.match(RustParser.RCURLYBRACE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public enumItems(): EnumItemsContext {
		let localctx: EnumItemsContext = new EnumItemsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 90, RustParser.RULE_enumItems);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 922;
			this.enumItem();
			this.state = 927;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 94, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 923;
					this.match(RustParser.COMMA);
					this.state = 924;
					this.enumItem();
					}
					}
				}
				this.state = 929;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 94, this._ctx);
			}
			this.state = 931;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===115) {
				{
				this.state = 930;
				this.match(RustParser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public enumItem(): EnumItemContext {
		let localctx: EnumItemContext = new EnumItemContext(this, this._ctx, this.state);
		this.enterRule(localctx, 92, RustParser.RULE_enumItem);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 936;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 933;
				this.outerAttribute();
				}
				}
				this.state = 938;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 940;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===21) {
				{
				this.state = 939;
				this.visibility();
				}
			}

			this.state = 942;
			this.identifier();
			this.state = 946;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 128:
				{
				this.state = 943;
				this.enumItemTuple();
				}
				break;
			case 124:
				{
				this.state = 944;
				this.enumItemStruct();
				}
				break;
			case 102:
				{
				this.state = 945;
				this.enumItemDiscriminant();
				}
				break;
			case 115:
			case 125:
				break;
			default:
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public enumItemTuple(): EnumItemTupleContext {
		let localctx: EnumItemTupleContext = new EnumItemTupleContext(this, this._ctx, this.state);
		this.enterRule(localctx, 94, RustParser.RULE_enumItemTuple);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 948;
			this.match(RustParser.LPAREN);
			this.state = 950;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 320875808) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 132120641) !== 0) || ((((_la - 80)) & ~0x1F) === 0 && ((1 << (_la - 80)) & 1140852105) !== 0) || ((((_la - 118)) & ~0x1F) === 0 && ((1 << (_la - 118)) & 1321) !== 0)) {
				{
				this.state = 949;
				this.tupleFields();
				}
			}

			this.state = 952;
			this.match(RustParser.RPAREN);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public enumItemStruct(): EnumItemStructContext {
		let localctx: EnumItemStructContext = new EnumItemStructContext(this, this._ctx, this.state);
		this.enterRule(localctx, 96, RustParser.RULE_enumItemStruct);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 954;
			this.match(RustParser.LCURLYBRACE);
			this.state = 956;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===21 || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 25) !== 0) || _la===121) {
				{
				this.state = 955;
				this.structFields();
				}
			}

			this.state = 958;
			this.match(RustParser.RCURLYBRACE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public enumItemDiscriminant(): EnumItemDiscriminantContext {
		let localctx: EnumItemDiscriminantContext = new EnumItemDiscriminantContext(this, this._ctx, this.state);
		this.enterRule(localctx, 98, RustParser.RULE_enumItemDiscriminant);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 960;
			this.match(RustParser.EQ);
			this.state = 961;
			this.expression(0);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public union_(): Union_Context {
		let localctx: Union_Context = new Union_Context(this, this._ctx, this.state);
		this.enterRule(localctx, 100, RustParser.RULE_union_);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 963;
			this.match(RustParser.KW_UNION);
			this.state = 964;
			this.identifier();
			this.state = 966;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===106) {
				{
				this.state = 965;
				this.genericParams();
				}
			}

			this.state = 969;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===34) {
				{
				this.state = 968;
				this.whereClause();
				}
			}

			this.state = 971;
			this.match(RustParser.LCURLYBRACE);
			this.state = 972;
			this.structFields();
			this.state = 973;
			this.match(RustParser.RCURLYBRACE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public constantItem(): ConstantItemContext {
		let localctx: ConstantItemContext = new ConstantItemContext(this, this._ctx, this.state);
		this.enterRule(localctx, 102, RustParser.RULE_constantItem);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 975;
			this.match(RustParser.KW_CONST);
			this.state = 978;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 54:
			case 57:
			case 58:
				{
				this.state = 976;
				this.identifier();
				}
				break;
			case 110:
				{
				this.state = 977;
				this.match(RustParser.UNDERSCORE);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			this.state = 980;
			this.match(RustParser.COLON);
			this.state = 981;
			this.type_();
			this.state = 984;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===102) {
				{
				this.state = 982;
				this.match(RustParser.EQ);
				this.state = 983;
				this.expression(0);
				}
			}

			this.state = 986;
			this.match(RustParser.SEMI);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public staticItem(): StaticItemContext {
		let localctx: StaticItemContext = new StaticItemContext(this, this._ctx, this.state);
		this.enterRule(localctx, 104, RustParser.RULE_staticItem);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 988;
			this.match(RustParser.KW_STATIC);
			this.state = 990;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===20) {
				{
				this.state = 989;
				this.match(RustParser.KW_MUT);
				}
			}

			this.state = 992;
			this.identifier();
			this.state = 993;
			this.match(RustParser.COLON);
			this.state = 994;
			this.type_();
			this.state = 997;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===102) {
				{
				this.state = 995;
				this.match(RustParser.EQ);
				this.state = 996;
				this.expression(0);
				}
			}

			this.state = 999;
			this.match(RustParser.SEMI);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public trait_(): Trait_Context {
		let localctx: Trait_Context = new Trait_Context(this, this._ctx, this.state);
		this.enterRule(localctx, 106, RustParser.RULE_trait_);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1002;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===32) {
				{
				this.state = 1001;
				this.match(RustParser.KW_UNSAFE);
				}
			}

			this.state = 1004;
			this.match(RustParser.KW_TRAIT);
			this.state = 1005;
			this.identifier();
			this.state = 1007;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===106) {
				{
				this.state = 1006;
				this.genericParams();
				}
			}

			this.state = 1013;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===117) {
				{
				this.state = 1009;
				this.match(RustParser.COLON);
				this.state = 1011;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 318769184) !== 0) || ((((_la - 53)) & ~0x1F) === 0 && ((1 << (_la - 53)) & 134217791) !== 0) || ((((_la - 118)) & ~0x1F) === 0 && ((1 << (_la - 118)) & 1057) !== 0)) {
					{
					this.state = 1010;
					this.typeParamBounds();
					}
				}

				}
			}

			this.state = 1016;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===34) {
				{
				this.state = 1015;
				this.whereClause();
				}
			}

			this.state = 1018;
			this.match(RustParser.LCURLYBRACE);
			this.state = 1022;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 112, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1019;
					this.innerAttribute();
					}
					}
				}
				this.state = 1024;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 112, this._ctx);
			}
			this.state = 1028;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 2434794792) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 121634833) !== 0) || _la===118 || _la===121) {
				{
				{
				this.state = 1025;
				this.associatedItem();
				}
				}
				this.state = 1030;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 1031;
			this.match(RustParser.RCURLYBRACE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public implementation(): ImplementationContext {
		let localctx: ImplementationContext = new ImplementationContext(this, this._ctx, this.state);
		this.enterRule(localctx, 108, RustParser.RULE_implementation);
		try {
			this.state = 1035;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 114, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1033;
				this.inherentImpl();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1034;
				this.traitImpl();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public inherentImpl(): InherentImplContext {
		let localctx: InherentImplContext = new InherentImplContext(this, this._ctx, this.state);
		this.enterRule(localctx, 110, RustParser.RULE_inherentImpl);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1037;
			this.match(RustParser.KW_IMPL);
			this.state = 1039;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 115, this._ctx) ) {
			case 1:
				{
				this.state = 1038;
				this.genericParams();
				}
				break;
			}
			this.state = 1041;
			this.type_();
			this.state = 1043;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===34) {
				{
				this.state = 1042;
				this.whereClause();
				}
			}

			this.state = 1045;
			this.match(RustParser.LCURLYBRACE);
			this.state = 1049;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 117, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1046;
					this.innerAttribute();
					}
					}
				}
				this.state = 1051;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 117, this._ctx);
			}
			this.state = 1055;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 2434794792) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 121634833) !== 0) || _la===118 || _la===121) {
				{
				{
				this.state = 1052;
				this.associatedItem();
				}
				}
				this.state = 1057;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 1058;
			this.match(RustParser.RCURLYBRACE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public traitImpl(): TraitImplContext {
		let localctx: TraitImplContext = new TraitImplContext(this, this._ctx, this.state);
		this.enterRule(localctx, 112, RustParser.RULE_traitImpl);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1061;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===32) {
				{
				this.state = 1060;
				this.match(RustParser.KW_UNSAFE);
				}
			}

			this.state = 1063;
			this.match(RustParser.KW_IMPL);
			this.state = 1065;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===106) {
				{
				this.state = 1064;
				this.genericParams();
				}
			}

			this.state = 1068;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===87) {
				{
				this.state = 1067;
				this.match(RustParser.NOT);
				}
			}

			this.state = 1070;
			this.typePath();
			this.state = 1071;
			this.match(RustParser.KW_FOR);
			this.state = 1072;
			this.type_();
			this.state = 1074;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===34) {
				{
				this.state = 1073;
				this.whereClause();
				}
			}

			this.state = 1076;
			this.match(RustParser.LCURLYBRACE);
			this.state = 1080;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 123, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1077;
					this.innerAttribute();
					}
					}
				}
				this.state = 1082;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 123, this._ctx);
			}
			this.state = 1086;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 2434794792) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 121634833) !== 0) || _la===118 || _la===121) {
				{
				{
				this.state = 1083;
				this.associatedItem();
				}
				}
				this.state = 1088;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 1089;
			this.match(RustParser.RCURLYBRACE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public externBlock(): ExternBlockContext {
		let localctx: ExternBlockContext = new ExternBlockContext(this, this._ctx, this.state);
		this.enterRule(localctx, 114, RustParser.RULE_externBlock);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1092;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===32) {
				{
				this.state = 1091;
				this.match(RustParser.KW_UNSAFE);
				}
			}

			this.state = 1094;
			this.match(RustParser.KW_EXTERN);
			this.state = 1096;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===69 || _la===70) {
				{
				this.state = 1095;
				this.abi();
				}
			}

			this.state = 1098;
			this.match(RustParser.LCURLYBRACE);
			this.state = 1102;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 127, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1099;
					this.innerAttribute();
					}
					}
				}
				this.state = 1104;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 127, this._ctx);
			}
			this.state = 1108;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 354420008) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 121634833) !== 0) || _la===118 || _la===121) {
				{
				{
				this.state = 1105;
				this.externalItem();
				}
				}
				this.state = 1110;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 1111;
			this.match(RustParser.RCURLYBRACE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public externalItem(): ExternalItemContext {
		let localctx: ExternalItemContext = new ExternalItemContext(this, this._ctx, this.state);
		this.enterRule(localctx, 116, RustParser.RULE_externalItem);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1116;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 1113;
				this.outerAttribute();
				}
				}
				this.state = 1118;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 1127;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 5:
			case 24:
			case 28:
			case 54:
			case 56:
			case 57:
			case 58:
			case 118:
				{
				this.state = 1119;
				this.macroInvocationSemi();
				}
				break;
			case 3:
			case 8:
			case 10:
			case 21:
			case 26:
			case 32:
			case 36:
				{
				this.state = 1121;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===21) {
					{
					this.state = 1120;
					this.visibility();
					}
				}

				this.state = 1125;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 26:
					{
					this.state = 1123;
					this.staticItem();
					}
					break;
				case 3:
				case 8:
				case 10:
				case 32:
				case 36:
					{
					this.state = 1124;
					this.function_();
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public genericParams(): GenericParamsContext {
		let localctx: GenericParamsContext = new GenericParamsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 118, RustParser.RULE_genericParams);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1129;
			this.match(RustParser.LT);
			this.state = 1142;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===3 || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 67108889) !== 0) || _la===121) {
				{
				this.state = 1135;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 133, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 1130;
						this.genericParam();
						this.state = 1131;
						this.match(RustParser.COMMA);
						}
						}
					}
					this.state = 1137;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 133, this._ctx);
				}
				this.state = 1138;
				this.genericParam();
				this.state = 1140;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===115) {
					{
					this.state = 1139;
					this.match(RustParser.COMMA);
					}
				}

				}
			}

			this.state = 1144;
			this.match(RustParser.GT);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public genericParam(): GenericParamContext {
		let localctx: GenericParamContext = new GenericParamContext(this, this._ctx, this.state);
		this.enterRule(localctx, 120, RustParser.RULE_genericParam);
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1149;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 136, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1146;
					this.outerAttribute();
					}
					}
				}
				this.state = 1151;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 136, this._ctx);
			}
			this.state = 1155;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 137, this._ctx) ) {
			case 1:
				{
				this.state = 1152;
				this.lifetimeParam();
				}
				break;
			case 2:
				{
				this.state = 1153;
				this.typeParam();
				}
				break;
			case 3:
				{
				this.state = 1154;
				this.constParam();
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public lifetimeParam(): LifetimeParamContext {
		let localctx: LifetimeParamContext = new LifetimeParamContext(this, this._ctx, this.state);
		this.enterRule(localctx, 122, RustParser.RULE_lifetimeParam);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1158;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===121) {
				{
				this.state = 1157;
				this.outerAttribute();
				}
			}

			this.state = 1160;
			this.match(RustParser.LIFETIME_OR_LABEL);
			this.state = 1163;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===117) {
				{
				this.state = 1161;
				this.match(RustParser.COLON);
				this.state = 1162;
				this.lifetimeBounds();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public typeParam(): TypeParamContext {
		let localctx: TypeParamContext = new TypeParamContext(this, this._ctx, this.state);
		this.enterRule(localctx, 124, RustParser.RULE_typeParam);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1166;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===121) {
				{
				this.state = 1165;
				this.outerAttribute();
				}
			}

			this.state = 1168;
			this.identifier();
			this.state = 1173;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===117) {
				{
				this.state = 1169;
				this.match(RustParser.COLON);
				this.state = 1171;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 318769184) !== 0) || ((((_la - 53)) & ~0x1F) === 0 && ((1 << (_la - 53)) & 134217791) !== 0) || ((((_la - 118)) & ~0x1F) === 0 && ((1 << (_la - 118)) & 1057) !== 0)) {
					{
					this.state = 1170;
					this.typeParamBounds();
					}
				}

				}
			}

			this.state = 1177;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===102) {
				{
				this.state = 1175;
				this.match(RustParser.EQ);
				this.state = 1176;
				this.type_();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public constParam(): ConstParamContext {
		let localctx: ConstParamContext = new ConstParamContext(this, this._ctx, this.state);
		this.enterRule(localctx, 126, RustParser.RULE_constParam);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1179;
			this.match(RustParser.KW_CONST);
			this.state = 1180;
			this.identifier();
			this.state = 1181;
			this.match(RustParser.COLON);
			this.state = 1182;
			this.type_();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public whereClause(): WhereClauseContext {
		let localctx: WhereClauseContext = new WhereClauseContext(this, this._ctx, this.state);
		this.enterRule(localctx, 128, RustParser.RULE_whereClause);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1184;
			this.match(RustParser.KW_WHERE);
			this.state = 1190;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 144, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1185;
					this.whereClauseItem();
					this.state = 1186;
					this.match(RustParser.COMMA);
					}
					}
				}
				this.state = 1192;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 144, this._ctx);
			}
			this.state = 1194;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 318778656) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 132120641) !== 0) || ((((_la - 80)) & ~0x1F) === 0 && ((1 << (_la - 80)) & 1140852105) !== 0) || ((((_la - 118)) & ~0x1F) === 0 && ((1 << (_la - 118)) & 1313) !== 0)) {
				{
				this.state = 1193;
				this.whereClauseItem();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public whereClauseItem(): WhereClauseItemContext {
		let localctx: WhereClauseItemContext = new WhereClauseItemContext(this, this._ctx, this.state);
		this.enterRule(localctx, 130, RustParser.RULE_whereClauseItem);
		try {
			this.state = 1198;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 146, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1196;
				this.lifetimeWhereClauseItem();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1197;
				this.typeBoundWhereClauseItem();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public lifetimeWhereClauseItem(): LifetimeWhereClauseItemContext {
		let localctx: LifetimeWhereClauseItemContext = new LifetimeWhereClauseItemContext(this, this._ctx, this.state);
		this.enterRule(localctx, 132, RustParser.RULE_lifetimeWhereClauseItem);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1200;
			this.lifetime();
			this.state = 1201;
			this.match(RustParser.COLON);
			this.state = 1202;
			this.lifetimeBounds();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public typeBoundWhereClauseItem(): TypeBoundWhereClauseItemContext {
		let localctx: TypeBoundWhereClauseItemContext = new TypeBoundWhereClauseItemContext(this, this._ctx, this.state);
		this.enterRule(localctx, 134, RustParser.RULE_typeBoundWhereClauseItem);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1205;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 147, this._ctx) ) {
			case 1:
				{
				this.state = 1204;
				this.forLifetimes();
				}
				break;
			}
			this.state = 1207;
			this.type_();
			this.state = 1208;
			this.match(RustParser.COLON);
			this.state = 1210;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 318769184) !== 0) || ((((_la - 53)) & ~0x1F) === 0 && ((1 << (_la - 53)) & 134217791) !== 0) || ((((_la - 118)) & ~0x1F) === 0 && ((1 << (_la - 118)) & 1057) !== 0)) {
				{
				this.state = 1209;
				this.typeParamBounds();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public forLifetimes(): ForLifetimesContext {
		let localctx: ForLifetimesContext = new ForLifetimesContext(this, this._ctx, this.state);
		this.enterRule(localctx, 136, RustParser.RULE_forLifetimes);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1212;
			this.match(RustParser.KW_FOR);
			this.state = 1213;
			this.genericParams();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public associatedItem(): AssociatedItemContext {
		let localctx: AssociatedItemContext = new AssociatedItemContext(this, this._ctx, this.state);
		this.enterRule(localctx, 138, RustParser.RULE_associatedItem);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1218;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 1215;
				this.outerAttribute();
				}
				}
				this.state = 1220;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 1230;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 5:
			case 24:
			case 28:
			case 54:
			case 56:
			case 57:
			case 58:
			case 118:
				{
				this.state = 1221;
				this.macroInvocationSemi();
				}
				break;
			case 3:
			case 8:
			case 10:
			case 21:
			case 31:
			case 32:
			case 36:
				{
				this.state = 1223;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===21) {
					{
					this.state = 1222;
					this.visibility();
					}
				}

				this.state = 1228;
				this._errHandler.sync(this);
				switch ( this._interp.adaptivePredict(this._input, 151, this._ctx) ) {
				case 1:
					{
					this.state = 1225;
					this.typeAlias();
					}
					break;
				case 2:
					{
					this.state = 1226;
					this.constantItem();
					}
					break;
				case 3:
					{
					this.state = 1227;
					this.function_();
					}
					break;
				}
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public innerAttribute(): InnerAttributeContext {
		let localctx: InnerAttributeContext = new InnerAttributeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 140, RustParser.RULE_innerAttribute);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1232;
			this.match(RustParser.POUND);
			this.state = 1233;
			this.match(RustParser.NOT);
			this.state = 1234;
			this.match(RustParser.LSQUAREBRACKET);
			this.state = 1235;
			this.attr();
			this.state = 1236;
			this.match(RustParser.RSQUAREBRACKET);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public outerAttribute(): OuterAttributeContext {
		let localctx: OuterAttributeContext = new OuterAttributeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 142, RustParser.RULE_outerAttribute);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1238;
			this.match(RustParser.POUND);
			this.state = 1239;
			this.match(RustParser.LSQUAREBRACKET);
			this.state = 1240;
			this.attr();
			this.state = 1241;
			this.match(RustParser.RSQUAREBRACKET);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public attr(): AttrContext {
		let localctx: AttrContext = new AttrContext(this, this._ctx, this.state);
		this.enterRule(localctx, 144, RustParser.RULE_attr);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1243;
			this.simplePath();
			this.state = 1245;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (((((_la - 102)) & ~0x1F) === 0 && ((1 << (_la - 102)) & 88080385) !== 0)) {
				{
				this.state = 1244;
				this.attrInput();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public attrInput(): AttrInputContext {
		let localctx: AttrInputContext = new AttrInputContext(this, this._ctx, this.state);
		this.enterRule(localctx, 146, RustParser.RULE_attrInput);
		try {
			this.state = 1250;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 124:
			case 126:
			case 128:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1247;
				this.delimTokenTree();
				}
				break;
			case 102:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1248;
				this.match(RustParser.EQ);
				this.state = 1249;
				this.literalExpression();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public statement(): StatementContext {
		let localctx: StatementContext = new StatementContext(this, this._ctx, this.state);
		this.enterRule(localctx, 148, RustParser.RULE_statement);
		try {
			this.state = 1257;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 155, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1252;
				this.match(RustParser.SEMI);
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1253;
				this.item();
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 1254;
				this.letStatement();
				}
				break;
			case 4:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 1255;
				this.expressionStatement();
				}
				break;
			case 5:
				this.enterOuterAlt(localctx, 5);
				{
				this.state = 1256;
				this.macroInvocationSemi();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public letStatement(): LetStatementContext {
		let localctx: LetStatementContext = new LetStatementContext(this, this._ctx, this.state);
		this.enterRule(localctx, 150, RustParser.RULE_letStatement);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1262;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 1259;
				this.outerAttribute();
				}
				}
				this.state = 1264;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 1265;
			this.match(RustParser.KW_LET);
			this.state = 1266;
			this.patternNoTopAlt();
			this.state = 1269;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===117) {
				{
				this.state = 1267;
				this.match(RustParser.COLON);
				this.state = 1268;
				this.type_();
				}
			}

			this.state = 1277;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===102) {
				{
				this.state = 1271;
				this.match(RustParser.EQ);
				this.state = 1272;
				this.expression(0);
				this.state = 1275;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===6) {
					{
					this.state = 1273;
					this.match(RustParser.KW_ELSE);
					this.state = 1274;
					this.blockExpression();
					}
				}

				}
			}

			this.state = 1279;
			this.match(RustParser.SEMI);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public expressionStatement(): ExpressionStatementContext {
		let localctx: ExpressionStatementContext = new ExpressionStatementContext(this, this._ctx, this.state);
		this.enterRule(localctx, 152, RustParser.RULE_expressionStatement);
		try {
			this.state = 1288;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 161, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1281;
				this.expression(0);
				this.state = 1282;
				this.match(RustParser.SEMI);
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1284;
				this.expressionWithBlock();
				this.state = 1286;
				this._errHandler.sync(this);
				switch ( this._interp.adaptivePredict(this._input, 160, this._ctx) ) {
				case 1:
					{
					this.state = 1285;
					this.match(RustParser.SEMI);
					}
					break;
				}
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}

	public expression(): ExpressionContext;
	public expression(_p: number): ExpressionContext;
	// @RuleVersion(0)
	public expression(_p?: number): ExpressionContext {
		if (_p === undefined) {
			_p = 0;
		}

		let _parentctx: ParserRuleContext = this._ctx;
		let _parentState: number = this.state;
		let localctx: ExpressionContext = new ExpressionContext(this, this._ctx, _parentState);
		let _prevctx: ExpressionContext = localctx;
		let _startState: number = 154;
		this.enterRecursionRule(localctx, 154, RustParser.RULE_expression, _p);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1370;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 175, this._ctx) ) {
			case 1:
				{
				localctx = new AttributedExpressionContext(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;

				this.state = 1292;
				this._errHandler.sync(this);
				_alt = 1;
				do {
					switch (_alt) {
					case 1:
						{
						{
						this.state = 1291;
						this.outerAttribute();
						}
						}
						break;
					default:
						throw new NoViableAltException(this);
					}
					this.state = 1294;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 162, this._ctx);
				} while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER);
				this.state = 1296;
				this.expression(40);
				}
				break;
			case 2:
				{
				localctx = new LiteralExpression_Context(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1298;
				this.literalExpression();
				}
				break;
			case 3:
				{
				localctx = new PathExpression_Context(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1299;
				this.pathExpression();
				}
				break;
			case 4:
				{
				localctx = new BorrowExpressionContext(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1300;
				_la = this._input.LA(1);
				if(!(_la===88 || _la===90)) {
				this._errHandler.recoverInline(this);
				}
				else {
					this._errHandler.reportMatch(this);
				    this.consume();
				}
				this.state = 1302;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===20) {
					{
					this.state = 1301;
					this.match(RustParser.KW_MUT);
					}
				}

				this.state = 1304;
				this.expression(30);
				}
				break;
			case 5:
				{
				localctx = new DereferenceExpressionContext(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1305;
				this.match(RustParser.STAR);
				this.state = 1306;
				this.expression(29);
				}
				break;
			case 6:
				{
				localctx = new NegationExpressionContext(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1307;
				_la = this._input.LA(1);
				if(!(_la===82 || _la===87)) {
				this._errHandler.recoverInline(this);
				}
				else {
					this._errHandler.reportMatch(this);
				    this.consume();
				}
				this.state = 1308;
				this.expression(28);
				}
				break;
			case 7:
				{
				localctx = new RangeExpressionContext(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1309;
				this.match(RustParser.DOTDOT);
				this.state = 1311;
				this._errHandler.sync(this);
				switch ( this._interp.adaptivePredict(this._input, 164, this._ctx) ) {
				case 1:
					{
					this.state = 1310;
					this.expression(0);
					}
					break;
				}
				}
				break;
			case 8:
				{
				localctx = new RangeExpressionContext(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1313;
				this.match(RustParser.DOTDOTEQ);
				this.state = 1314;
				this.expression(15);
				}
				break;
			case 9:
				{
				localctx = new ContinueExpressionContext(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1315;
				this.match(RustParser.KW_CONTINUE);
				this.state = 1317;
				this._errHandler.sync(this);
				switch ( this._interp.adaptivePredict(this._input, 165, this._ctx) ) {
				case 1:
					{
					this.state = 1316;
					this.match(RustParser.LIFETIME_OR_LABEL);
					}
					break;
				}
				this.state = 1320;
				this._errHandler.sync(this);
				switch ( this._interp.adaptivePredict(this._input, 166, this._ctx) ) {
				case 1:
					{
					this.state = 1319;
					this.expression(0);
					}
					break;
				}
				}
				break;
			case 10:
				{
				localctx = new BreakExpressionContext(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1322;
				this.match(RustParser.KW_BREAK);
				this.state = 1324;
				this._errHandler.sync(this);
				switch ( this._interp.adaptivePredict(this._input, 167, this._ctx) ) {
				case 1:
					{
					this.state = 1323;
					this.match(RustParser.LIFETIME_OR_LABEL);
					}
					break;
				}
				this.state = 1327;
				this._errHandler.sync(this);
				switch ( this._interp.adaptivePredict(this._input, 168, this._ctx) ) {
				case 1:
					{
					this.state = 1326;
					this.expression(0);
					}
					break;
				}
				}
				break;
			case 11:
				{
				localctx = new ReturnExpressionContext(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1329;
				this.match(RustParser.KW_RETURN);
				this.state = 1331;
				this._errHandler.sync(this);
				switch ( this._interp.adaptivePredict(this._input, 169, this._ctx) ) {
				case 1:
					{
					this.state = 1330;
					this.expression(0);
					}
					break;
				}
				}
				break;
			case 12:
				{
				localctx = new GroupedExpressionContext(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1333;
				this.match(RustParser.LPAREN);
				this.state = 1337;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 170, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 1334;
						this.innerAttribute();
						}
						}
					}
					this.state = 1339;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 170, this._ctx);
				}
				this.state = 1340;
				this.expression(0);
				this.state = 1341;
				this.match(RustParser.RPAREN);
				}
				break;
			case 13:
				{
				localctx = new ArrayExpressionContext(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1343;
				this.match(RustParser.LSQUAREBRACKET);
				this.state = 1347;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 171, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 1344;
						this.innerAttribute();
						}
						}
					}
					this.state = 1349;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 171, this._ctx);
				}
				this.state = 1351;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1401625140) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 121634841) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 16308351) !== 0) || ((((_la - 106)) & ~0x1F) === 0 && ((1 << (_la - 106)) & 5542209) !== 0)) {
					{
					this.state = 1350;
					this.arrayElements();
					}
				}

				this.state = 1353;
				this.match(RustParser.RSQUAREBRACKET);
				}
				break;
			case 14:
				{
				localctx = new TupleExpressionContext(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1354;
				this.match(RustParser.LPAREN);
				this.state = 1358;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 173, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 1355;
						this.innerAttribute();
						}
						}
					}
					this.state = 1360;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 173, this._ctx);
				}
				this.state = 1362;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1401625140) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 121634841) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 16308351) !== 0) || ((((_la - 106)) & ~0x1F) === 0 && ((1 << (_la - 106)) & 5542209) !== 0)) {
					{
					this.state = 1361;
					this.tupleElements();
					}
				}

				this.state = 1364;
				this.match(RustParser.RPAREN);
				}
				break;
			case 15:
				{
				localctx = new StructExpression_Context(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1365;
				this.structExpression();
				}
				break;
			case 16:
				{
				localctx = new EnumerationVariantExpression_Context(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1366;
				this.enumerationVariantExpression();
				}
				break;
			case 17:
				{
				localctx = new ClosureExpression_Context(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1367;
				this.closureExpression();
				}
				break;
			case 18:
				{
				localctx = new ExpressionWithBlock_Context(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1368;
				this.expressionWithBlock();
				}
				break;
			case 19:
				{
				localctx = new MacroInvocationAsExpressionContext(this, localctx);
				this._ctx = localctx;
				_prevctx = localctx;
				this.state = 1369;
				this.macroInvocation();
				}
				break;
			}
			this._ctx.stop = this._input.LT(-1);
			this.state = 1455;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 181, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					if (this._parseListeners != null) {
						this.triggerExitRuleEvent();
					}
					_prevctx = localctx;
					{
					this.state = 1453;
					this._errHandler.sync(this);
					switch ( this._interp.adaptivePredict(this._input, 180, this._ctx) ) {
					case 1:
						{
						localctx = new ArithmeticOrLogicalExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1372;
						if (!(this.precpred(this._ctx, 26))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 26)");
						}
						this.state = 1373;
						_la = this._input.LA(1);
						if(!(((((_la - 83)) & ~0x1F) === 0 && ((1 << (_la - 83)) & 7) !== 0))) {
						this._errHandler.recoverInline(this);
						}
						else {
							this._errHandler.reportMatch(this);
						    this.consume();
						}
						this.state = 1374;
						this.expression(27);
						}
						break;
					case 2:
						{
						localctx = new ArithmeticOrLogicalExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1375;
						if (!(this.precpred(this._ctx, 25))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 25)");
						}
						this.state = 1376;
						_la = this._input.LA(1);
						if(!(_la===81 || _la===82)) {
						this._errHandler.recoverInline(this);
						}
						else {
							this._errHandler.reportMatch(this);
						    this.consume();
						}
						this.state = 1377;
						this.expression(26);
						}
						break;
					case 3:
						{
						localctx = new ArithmeticOrLogicalExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1378;
						if (!(this.precpred(this._ctx, 24))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 24)");
						}
						this.state = 1381;
						this._errHandler.sync(this);
						switch (this._input.LA(1)) {
						case 106:
							{
							this.state = 1379;
							this.shl();
							}
							break;
						case 105:
							{
							this.state = 1380;
							this.shr();
							}
							break;
						default:
							throw new NoViableAltException(this);
						}
						this.state = 1383;
						this.expression(25);
						}
						break;
					case 4:
						{
						localctx = new ArithmeticOrLogicalExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1385;
						if (!(this.precpred(this._ctx, 23))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 23)");
						}
						this.state = 1386;
						this.match(RustParser.AND);
						this.state = 1387;
						this.expression(24);
						}
						break;
					case 5:
						{
						localctx = new ArithmeticOrLogicalExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1388;
						if (!(this.precpred(this._ctx, 22))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 22)");
						}
						this.state = 1389;
						this.match(RustParser.CARET);
						this.state = 1390;
						this.expression(23);
						}
						break;
					case 6:
						{
						localctx = new ArithmeticOrLogicalExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1391;
						if (!(this.precpred(this._ctx, 21))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 21)");
						}
						this.state = 1392;
						this.match(RustParser.OR);
						this.state = 1393;
						this.expression(22);
						}
						break;
					case 7:
						{
						localctx = new ComparisonExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1394;
						if (!(this.precpred(this._ctx, 20))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 20)");
						}
						this.state = 1395;
						this.comparisonOperator();
						this.state = 1396;
						this.expression(21);
						}
						break;
					case 8:
						{
						localctx = new LazyBooleanExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1398;
						if (!(this.precpred(this._ctx, 19))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 19)");
						}
						this.state = 1399;
						this.match(RustParser.ANDAND);
						this.state = 1400;
						this.expression(20);
						}
						break;
					case 9:
						{
						localctx = new LazyBooleanExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1401;
						if (!(this.precpred(this._ctx, 18))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 18)");
						}
						this.state = 1402;
						this.match(RustParser.OROR);
						this.state = 1403;
						this.expression(19);
						}
						break;
					case 10:
						{
						localctx = new RangeExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1404;
						if (!(this.precpred(this._ctx, 14))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 14)");
						}
						this.state = 1405;
						this.match(RustParser.DOTDOTEQ);
						this.state = 1406;
						this.expression(15);
						}
						break;
					case 11:
						{
						localctx = new AssignmentExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1407;
						if (!(this.precpred(this._ctx, 13))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 13)");
						}
						this.state = 1408;
						this.match(RustParser.EQ);
						this.state = 1409;
						this.expression(14);
						}
						break;
					case 12:
						{
						localctx = new CompoundAssignmentExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1410;
						if (!(this.precpred(this._ctx, 12))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 12)");
						}
						this.state = 1411;
						this.compoundAssignOperator();
						this.state = 1412;
						this.expression(13);
						}
						break;
					case 13:
						{
						localctx = new MethodCallExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1414;
						if (!(this.precpred(this._ctx, 37))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 37)");
						}
						this.state = 1415;
						this.match(RustParser.DOT);
						this.state = 1416;
						this.pathExprSegment();
						this.state = 1417;
						this.match(RustParser.LPAREN);
						this.state = 1419;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1401625140) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 121634841) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 16308351) !== 0) || ((((_la - 106)) & ~0x1F) === 0 && ((1 << (_la - 106)) & 5542209) !== 0)) {
							{
							this.state = 1418;
							this.callParams();
							}
						}

						this.state = 1421;
						this.match(RustParser.RPAREN);
						}
						break;
					case 14:
						{
						localctx = new FieldExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1423;
						if (!(this.precpred(this._ctx, 36))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 36)");
						}
						this.state = 1424;
						this.match(RustParser.DOT);
						this.state = 1425;
						this.identifier();
						}
						break;
					case 15:
						{
						localctx = new TupleIndexingExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1426;
						if (!(this.precpred(this._ctx, 35))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 35)");
						}
						this.state = 1427;
						this.match(RustParser.DOT);
						this.state = 1428;
						this.tupleIndex();
						}
						break;
					case 16:
						{
						localctx = new AwaitExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1429;
						if (!(this.precpred(this._ctx, 34))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 34)");
						}
						this.state = 1430;
						this.match(RustParser.DOT);
						this.state = 1431;
						this.match(RustParser.KW_AWAIT);
						}
						break;
					case 17:
						{
						localctx = new CallExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1432;
						if (!(this.precpred(this._ctx, 33))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 33)");
						}
						this.state = 1433;
						this.match(RustParser.LPAREN);
						this.state = 1435;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1401625140) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 121634841) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 16308351) !== 0) || ((((_la - 106)) & ~0x1F) === 0 && ((1 << (_la - 106)) & 5542209) !== 0)) {
							{
							this.state = 1434;
							this.callParams();
							}
						}

						this.state = 1437;
						this.match(RustParser.RPAREN);
						}
						break;
					case 18:
						{
						localctx = new IndexExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1438;
						if (!(this.precpred(this._ctx, 32))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 32)");
						}
						this.state = 1439;
						this.match(RustParser.LSQUAREBRACKET);
						this.state = 1440;
						this.expression(0);
						this.state = 1441;
						this.match(RustParser.RSQUAREBRACKET);
						}
						break;
					case 19:
						{
						localctx = new ErrorPropagationExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1443;
						if (!(this.precpred(this._ctx, 31))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 31)");
						}
						this.state = 1444;
						this.match(RustParser.QUESTION);
						}
						break;
					case 20:
						{
						localctx = new TypeCastExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1445;
						if (!(this.precpred(this._ctx, 27))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 27)");
						}
						this.state = 1446;
						this.match(RustParser.KW_AS);
						this.state = 1447;
						this.typeNoBounds();
						}
						break;
					case 21:
						{
						localctx = new RangeExpressionContext(this, new ExpressionContext(this, _parentctx, _parentState));
						this.pushNewRecursionContext(localctx, _startState, RustParser.RULE_expression);
						this.state = 1448;
						if (!(this.precpred(this._ctx, 17))) {
							throw this.createFailedPredicateException("this.precpred(this._ctx, 17)");
						}
						this.state = 1449;
						this.match(RustParser.DOTDOT);
						this.state = 1451;
						this._errHandler.sync(this);
						switch ( this._interp.adaptivePredict(this._input, 179, this._ctx) ) {
						case 1:
							{
							this.state = 1450;
							this.expression(0);
							}
							break;
						}
						}
						break;
					}
					}
				}
				this.state = 1457;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 181, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.unrollRecursionContexts(_parentctx);
		}
		return localctx;
	}
	// @RuleVersion(0)
	public comparisonOperator(): ComparisonOperatorContext {
		let localctx: ComparisonOperatorContext = new ComparisonOperatorContext(this, this._ctx, this.state);
		this.enterRule(localctx, 156, RustParser.RULE_comparisonOperator);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1458;
			_la = this._input.LA(1);
			if(!(((((_la - 103)) & ~0x1F) === 0 && ((1 << (_la - 103)) & 63) !== 0))) {
			this._errHandler.recoverInline(this);
			}
			else {
				this._errHandler.reportMatch(this);
			    this.consume();
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public compoundAssignOperator(): CompoundAssignOperatorContext {
		let localctx: CompoundAssignOperatorContext = new CompoundAssignOperatorContext(this, this._ctx, this.state);
		this.enterRule(localctx, 158, RustParser.RULE_compoundAssignOperator);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1460;
			_la = this._input.LA(1);
			if(!(((((_la - 92)) & ~0x1F) === 0 && ((1 << (_la - 92)) & 1023) !== 0))) {
			this._errHandler.recoverInline(this);
			}
			else {
				this._errHandler.reportMatch(this);
			    this.consume();
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public expressionWithBlock(): ExpressionWithBlockContext {
		let localctx: ExpressionWithBlockContext = new ExpressionWithBlockContext(this, this._ctx, this.state);
		this.enterRule(localctx, 160, RustParser.RULE_expressionWithBlock);
		try {
			let _alt: number;
			this.state = 1479;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 183, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1463;
				this._errHandler.sync(this);
				_alt = 1;
				do {
					switch (_alt) {
					case 1:
						{
						{
						this.state = 1462;
						this.outerAttribute();
						}
						}
						break;
					default:
						throw new NoViableAltException(this);
					}
					this.state = 1465;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 182, this._ctx);
				} while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER);
				this.state = 1467;
				this.expressionWithBlock();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1469;
				this.blockExpression();
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 1470;
				this.loopLabel();
				this.state = 1471;
				this.blockExpression();
				}
				break;
			case 4:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 1473;
				this.asyncBlockExpression();
				}
				break;
			case 5:
				this.enterOuterAlt(localctx, 5);
				{
				this.state = 1474;
				this.unsafeBlockExpression();
				}
				break;
			case 6:
				this.enterOuterAlt(localctx, 6);
				{
				this.state = 1475;
				this.loopExpression();
				}
				break;
			case 7:
				this.enterOuterAlt(localctx, 7);
				{
				this.state = 1476;
				this.ifExpression();
				}
				break;
			case 8:
				this.enterOuterAlt(localctx, 8);
				{
				this.state = 1477;
				this.ifLetExpression();
				}
				break;
			case 9:
				this.enterOuterAlt(localctx, 9);
				{
				this.state = 1478;
				this.matchExpression();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public literalExpression(): LiteralExpressionContext {
		let localctx: LiteralExpressionContext = new LiteralExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 162, RustParser.RULE_literalExpression);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1481;
			_la = this._input.LA(1);
			if(!(_la===9 || _la===30 || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 2175) !== 0))) {
			this._errHandler.recoverInline(this);
			}
			else {
				this._errHandler.reportMatch(this);
			    this.consume();
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public pathExpression(): PathExpressionContext {
		let localctx: PathExpressionContext = new PathExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 164, RustParser.RULE_pathExpression);
		try {
			this.state = 1485;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 5:
			case 24:
			case 25:
			case 28:
			case 54:
			case 56:
			case 57:
			case 58:
			case 118:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1483;
				this.pathInExpression();
				}
				break;
			case 106:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1484;
				this.qualifiedPathInExpression();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public blockExpression(): BlockExpressionContext {
		let localctx: BlockExpressionContext = new BlockExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 166, RustParser.RULE_blockExpression);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1487;
			this.match(RustParser.LCURLYBRACE);
			this.state = 1491;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 185, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1488;
					this.innerAttribute();
					}
					}
				}
				this.state = 1493;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 185, this._ctx);
			}
			this.state = 1495;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4289707964) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 122683419) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 16308351) !== 0) || ((((_la - 106)) & ~0x1F) === 0 && ((1 << (_la - 106)) & 5543233) !== 0)) {
				{
				this.state = 1494;
				this.statements();
				}
			}

			this.state = 1497;
			this.match(RustParser.RCURLYBRACE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public statements(): StatementsContext {
		let localctx: StatementsContext = new StatementsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 168, RustParser.RULE_statements);
		let _la: number;
		try {
			let _alt: number;
			this.state = 1508;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 189, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1500;
				this._errHandler.sync(this);
				_alt = 1;
				do {
					switch (_alt) {
					case 1:
						{
						{
						this.state = 1499;
						this.statement();
						}
						}
						break;
					default:
						throw new NoViableAltException(this);
					}
					this.state = 1502;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 187, this._ctx);
				} while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER);
				this.state = 1505;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1401625140) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 121634841) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 16308351) !== 0) || ((((_la - 106)) & ~0x1F) === 0 && ((1 << (_la - 106)) & 5542209) !== 0)) {
					{
					this.state = 1504;
					this.expression(0);
					}
				}

				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1507;
				this.expression(0);
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public asyncBlockExpression(): AsyncBlockExpressionContext {
		let localctx: AsyncBlockExpressionContext = new AsyncBlockExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 170, RustParser.RULE_asyncBlockExpression);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1510;
			this.match(RustParser.KW_ASYNC);
			this.state = 1512;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===19) {
				{
				this.state = 1511;
				this.match(RustParser.KW_MOVE);
				}
			}

			this.state = 1514;
			this.blockExpression();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public unsafeBlockExpression(): UnsafeBlockExpressionContext {
		let localctx: UnsafeBlockExpressionContext = new UnsafeBlockExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 172, RustParser.RULE_unsafeBlockExpression);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1516;
			this.match(RustParser.KW_UNSAFE);
			this.state = 1517;
			this.blockExpression();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public arrayElements(): ArrayElementsContext {
		let localctx: ArrayElementsContext = new ArrayElementsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 174, RustParser.RULE_arrayElements);
		let _la: number;
		try {
			let _alt: number;
			this.state = 1534;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 193, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1519;
				this.expression(0);
				this.state = 1524;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 191, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 1520;
						this.match(RustParser.COMMA);
						this.state = 1521;
						this.expression(0);
						}
						}
					}
					this.state = 1526;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 191, this._ctx);
				}
				this.state = 1528;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===115) {
					{
					this.state = 1527;
					this.match(RustParser.COMMA);
					}
				}

				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1530;
				this.expression(0);
				this.state = 1531;
				this.match(RustParser.SEMI);
				this.state = 1532;
				this.expression(0);
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public tupleElements(): TupleElementsContext {
		let localctx: TupleElementsContext = new TupleElementsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 176, RustParser.RULE_tupleElements);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1539;
			this._errHandler.sync(this);
			_alt = 1;
			do {
				switch (_alt) {
				case 1:
					{
					{
					this.state = 1536;
					this.expression(0);
					this.state = 1537;
					this.match(RustParser.COMMA);
					}
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				this.state = 1541;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 194, this._ctx);
			} while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER);
			this.state = 1544;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1401625140) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 121634841) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 16308351) !== 0) || ((((_la - 106)) & ~0x1F) === 0 && ((1 << (_la - 106)) & 5542209) !== 0)) {
				{
				this.state = 1543;
				this.expression(0);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public tupleIndex(): TupleIndexContext {
		let localctx: TupleIndexContext = new TupleIndexContext(this, this._ctx, this.state);
		this.enterRule(localctx, 178, RustParser.RULE_tupleIndex);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1546;
			this.match(RustParser.INTEGER_LITERAL);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structExpression(): StructExpressionContext {
		let localctx: StructExpressionContext = new StructExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 180, RustParser.RULE_structExpression);
		try {
			this.state = 1551;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 196, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1548;
				this.structExprStruct();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1549;
				this.structExprTuple();
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 1550;
				this.structExprUnit();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structExprStruct(): StructExprStructContext {
		let localctx: StructExprStructContext = new StructExprStructContext(this, this._ctx, this.state);
		this.enterRule(localctx, 182, RustParser.RULE_structExprStruct);
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1553;
			this.pathInExpression();
			this.state = 1554;
			this.match(RustParser.LCURLYBRACE);
			this.state = 1558;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 197, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1555;
					this.innerAttribute();
					}
					}
				}
				this.state = 1560;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 197, this._ctx);
			}
			this.state = 1563;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 54:
			case 57:
			case 58:
			case 74:
			case 121:
				{
				this.state = 1561;
				this.structExprFields();
				}
				break;
			case 112:
				{
				this.state = 1562;
				this.structBase();
				}
				break;
			case 125:
				break;
			default:
				break;
			}
			this.state = 1565;
			this.match(RustParser.RCURLYBRACE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structExprFields(): StructExprFieldsContext {
		let localctx: StructExprFieldsContext = new StructExprFieldsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 184, RustParser.RULE_structExprFields);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1567;
			this.structExprField();
			this.state = 1572;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 199, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1568;
					this.match(RustParser.COMMA);
					this.state = 1569;
					this.structExprField();
					}
					}
				}
				this.state = 1574;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 199, this._ctx);
			}
			this.state = 1580;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 201, this._ctx) ) {
			case 1:
				{
				this.state = 1575;
				this.match(RustParser.COMMA);
				this.state = 1576;
				this.structBase();
				}
				break;
			case 2:
				{
				this.state = 1578;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===115) {
					{
					this.state = 1577;
					this.match(RustParser.COMMA);
					}
				}

				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structExprField(): StructExprFieldContext {
		let localctx: StructExprFieldContext = new StructExprFieldContext(this, this._ctx, this.state);
		this.enterRule(localctx, 186, RustParser.RULE_structExprField);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1585;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 1582;
				this.outerAttribute();
				}
				}
				this.state = 1587;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 1596;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 204, this._ctx) ) {
			case 1:
				{
				this.state = 1588;
				this.identifier();
				}
				break;
			case 2:
				{
				this.state = 1591;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 54:
				case 57:
				case 58:
					{
					this.state = 1589;
					this.identifier();
					}
					break;
				case 74:
					{
					this.state = 1590;
					this.tupleIndex();
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				this.state = 1593;
				this.match(RustParser.COLON);
				this.state = 1594;
				this.expression(0);
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structBase(): StructBaseContext {
		let localctx: StructBaseContext = new StructBaseContext(this, this._ctx, this.state);
		this.enterRule(localctx, 188, RustParser.RULE_structBase);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1598;
			this.match(RustParser.DOTDOT);
			this.state = 1599;
			this.expression(0);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structExprTuple(): StructExprTupleContext {
		let localctx: StructExprTupleContext = new StructExprTupleContext(this, this._ctx, this.state);
		this.enterRule(localctx, 190, RustParser.RULE_structExprTuple);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1601;
			this.pathInExpression();
			this.state = 1602;
			this.match(RustParser.LPAREN);
			this.state = 1606;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 205, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1603;
					this.innerAttribute();
					}
					}
				}
				this.state = 1608;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 205, this._ctx);
			}
			this.state = 1620;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1401625140) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 121634841) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 16308351) !== 0) || ((((_la - 106)) & ~0x1F) === 0 && ((1 << (_la - 106)) & 5542209) !== 0)) {
				{
				this.state = 1609;
				this.expression(0);
				this.state = 1614;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 206, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 1610;
						this.match(RustParser.COMMA);
						this.state = 1611;
						this.expression(0);
						}
						}
					}
					this.state = 1616;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 206, this._ctx);
				}
				this.state = 1618;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===115) {
					{
					this.state = 1617;
					this.match(RustParser.COMMA);
					}
				}

				}
			}

			this.state = 1622;
			this.match(RustParser.RPAREN);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structExprUnit(): StructExprUnitContext {
		let localctx: StructExprUnitContext = new StructExprUnitContext(this, this._ctx, this.state);
		this.enterRule(localctx, 192, RustParser.RULE_structExprUnit);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1624;
			this.pathInExpression();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public enumerationVariantExpression(): EnumerationVariantExpressionContext {
		let localctx: EnumerationVariantExpressionContext = new EnumerationVariantExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 194, RustParser.RULE_enumerationVariantExpression);
		try {
			this.state = 1629;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 209, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1626;
				this.enumExprStruct();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1627;
				this.enumExprTuple();
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 1628;
				this.enumExprFieldless();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public enumExprStruct(): EnumExprStructContext {
		let localctx: EnumExprStructContext = new EnumExprStructContext(this, this._ctx, this.state);
		this.enterRule(localctx, 196, RustParser.RULE_enumExprStruct);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1631;
			this.pathInExpression();
			this.state = 1632;
			this.match(RustParser.LCURLYBRACE);
			this.state = 1634;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 1048601) !== 0)) {
				{
				this.state = 1633;
				this.enumExprFields();
				}
			}

			this.state = 1636;
			this.match(RustParser.RCURLYBRACE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public enumExprFields(): EnumExprFieldsContext {
		let localctx: EnumExprFieldsContext = new EnumExprFieldsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 198, RustParser.RULE_enumExprFields);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1638;
			this.enumExprField();
			this.state = 1643;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 211, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1639;
					this.match(RustParser.COMMA);
					this.state = 1640;
					this.enumExprField();
					}
					}
				}
				this.state = 1645;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 211, this._ctx);
			}
			this.state = 1647;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===115) {
				{
				this.state = 1646;
				this.match(RustParser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public enumExprField(): EnumExprFieldContext {
		let localctx: EnumExprFieldContext = new EnumExprFieldContext(this, this._ctx, this.state);
		this.enterRule(localctx, 200, RustParser.RULE_enumExprField);
		try {
			this.state = 1657;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 214, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1649;
				this.identifier();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1652;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 54:
				case 57:
				case 58:
					{
					this.state = 1650;
					this.identifier();
					}
					break;
				case 74:
					{
					this.state = 1651;
					this.tupleIndex();
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				this.state = 1654;
				this.match(RustParser.COLON);
				this.state = 1655;
				this.expression(0);
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public enumExprTuple(): EnumExprTupleContext {
		let localctx: EnumExprTupleContext = new EnumExprTupleContext(this, this._ctx, this.state);
		this.enterRule(localctx, 202, RustParser.RULE_enumExprTuple);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1659;
			this.pathInExpression();
			this.state = 1660;
			this.match(RustParser.LPAREN);
			this.state = 1672;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1401625140) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 121634841) !== 0) || ((((_la - 68)) & ~0x1F) === 0 && ((1 << (_la - 68)) & 16308351) !== 0) || ((((_la - 106)) & ~0x1F) === 0 && ((1 << (_la - 106)) & 5542209) !== 0)) {
				{
				this.state = 1661;
				this.expression(0);
				this.state = 1666;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 215, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 1662;
						this.match(RustParser.COMMA);
						this.state = 1663;
						this.expression(0);
						}
						}
					}
					this.state = 1668;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 215, this._ctx);
				}
				this.state = 1670;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===115) {
					{
					this.state = 1669;
					this.match(RustParser.COMMA);
					}
				}

				}
			}

			this.state = 1674;
			this.match(RustParser.RPAREN);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public enumExprFieldless(): EnumExprFieldlessContext {
		let localctx: EnumExprFieldlessContext = new EnumExprFieldlessContext(this, this._ctx, this.state);
		this.enterRule(localctx, 204, RustParser.RULE_enumExprFieldless);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1676;
			this.pathInExpression();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public callParams(): CallParamsContext {
		let localctx: CallParamsContext = new CallParamsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 206, RustParser.RULE_callParams);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1678;
			this.expression(0);
			this.state = 1683;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 218, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1679;
					this.match(RustParser.COMMA);
					this.state = 1680;
					this.expression(0);
					}
					}
				}
				this.state = 1685;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 218, this._ctx);
			}
			this.state = 1687;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===115) {
				{
				this.state = 1686;
				this.match(RustParser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public closureExpression(): ClosureExpressionContext {
		let localctx: ClosureExpressionContext = new ClosureExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 208, RustParser.RULE_closureExpression);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1690;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===19) {
				{
				this.state = 1689;
				this.match(RustParser.KW_MOVE);
				}
			}

			this.state = 1698;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 91:
				{
				this.state = 1692;
				this.match(RustParser.OROR);
				}
				break;
			case 89:
				{
				this.state = 1693;
				this.match(RustParser.OR);
				this.state = 1695;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1397752352) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 304070685) !== 0) || ((((_la - 88)) & ~0x1F) === 0 && ((1 << (_la - 88)) & 1094975493) !== 0) || ((((_la - 121)) & ~0x1F) === 0 && ((1 << (_la - 121)) & 161) !== 0)) {
					{
					this.state = 1694;
					this.closureParameters();
					}
				}

				this.state = 1697;
				this.match(RustParser.OR);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			this.state = 1705;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 2:
			case 4:
			case 5:
			case 9:
			case 11:
			case 12:
			case 16:
			case 17:
			case 19:
			case 23:
			case 24:
			case 25:
			case 28:
			case 30:
			case 32:
			case 35:
			case 36:
			case 54:
			case 56:
			case 57:
			case 58:
			case 68:
			case 69:
			case 70:
			case 71:
			case 72:
			case 73:
			case 74:
			case 79:
			case 80:
			case 82:
			case 83:
			case 87:
			case 88:
			case 89:
			case 90:
			case 91:
			case 106:
			case 112:
			case 114:
			case 118:
			case 121:
			case 124:
			case 126:
			case 128:
				{
				this.state = 1700;
				this.expression(0);
				}
				break;
			case 119:
				{
				this.state = 1701;
				this.match(RustParser.RARROW);
				this.state = 1702;
				this.typeNoBounds();
				this.state = 1703;
				this.blockExpression();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public closureParameters(): ClosureParametersContext {
		let localctx: ClosureParametersContext = new ClosureParametersContext(this, this._ctx, this.state);
		this.enterRule(localctx, 210, RustParser.RULE_closureParameters);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1707;
			this.closureParam();
			this.state = 1712;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 224, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1708;
					this.match(RustParser.COMMA);
					this.state = 1709;
					this.closureParam();
					}
					}
				}
				this.state = 1714;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 224, this._ctx);
			}
			this.state = 1716;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===115) {
				{
				this.state = 1715;
				this.match(RustParser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public closureParam(): ClosureParamContext {
		let localctx: ClosureParamContext = new ClosureParamContext(this, this._ctx, this.state);
		this.enterRule(localctx, 212, RustParser.RULE_closureParam);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1721;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 1718;
				this.outerAttribute();
				}
				}
				this.state = 1723;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 1724;
			this.patternNoTopAlt();
			this.state = 1727;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===117) {
				{
				this.state = 1725;
				this.match(RustParser.COLON);
				this.state = 1726;
				this.type_();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public loopExpression(): LoopExpressionContext {
		let localctx: LoopExpressionContext = new LoopExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 214, RustParser.RULE_loopExpression);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1730;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===80) {
				{
				this.state = 1729;
				this.loopLabel();
				}
			}

			this.state = 1736;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 229, this._ctx) ) {
			case 1:
				{
				this.state = 1732;
				this.infiniteLoopExpression();
				}
				break;
			case 2:
				{
				this.state = 1733;
				this.predicateLoopExpression();
				}
				break;
			case 3:
				{
				this.state = 1734;
				this.predicatePatternLoopExpression();
				}
				break;
			case 4:
				{
				this.state = 1735;
				this.iteratorLoopExpression();
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public infiniteLoopExpression(): InfiniteLoopExpressionContext {
		let localctx: InfiniteLoopExpressionContext = new InfiniteLoopExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 216, RustParser.RULE_infiniteLoopExpression);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1738;
			this.match(RustParser.KW_LOOP);
			this.state = 1739;
			this.blockExpression();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public predicateLoopExpression(): PredicateLoopExpressionContext {
		let localctx: PredicateLoopExpressionContext = new PredicateLoopExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 218, RustParser.RULE_predicateLoopExpression);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1741;
			this.match(RustParser.KW_WHILE);
			this.state = 1742;
			this.expression(0);
			this.state = 1743;
			this.blockExpression();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public predicatePatternLoopExpression(): PredicatePatternLoopExpressionContext {
		let localctx: PredicatePatternLoopExpressionContext = new PredicatePatternLoopExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 220, RustParser.RULE_predicatePatternLoopExpression);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1745;
			this.match(RustParser.KW_WHILE);
			this.state = 1746;
			this.match(RustParser.KW_LET);
			this.state = 1747;
			this.pattern();
			this.state = 1748;
			this.match(RustParser.EQ);
			this.state = 1749;
			this.expression(0);
			this.state = 1750;
			this.blockExpression();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public iteratorLoopExpression(): IteratorLoopExpressionContext {
		let localctx: IteratorLoopExpressionContext = new IteratorLoopExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 222, RustParser.RULE_iteratorLoopExpression);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1752;
			this.match(RustParser.KW_FOR);
			this.state = 1753;
			this.pattern();
			this.state = 1754;
			this.match(RustParser.KW_IN);
			this.state = 1755;
			this.expression(0);
			this.state = 1756;
			this.blockExpression();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public loopLabel(): LoopLabelContext {
		let localctx: LoopLabelContext = new LoopLabelContext(this, this._ctx, this.state);
		this.enterRule(localctx, 224, RustParser.RULE_loopLabel);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1758;
			this.match(RustParser.LIFETIME_OR_LABEL);
			this.state = 1759;
			this.match(RustParser.COLON);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public ifExpression(): IfExpressionContext {
		let localctx: IfExpressionContext = new IfExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 226, RustParser.RULE_ifExpression);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1761;
			this.match(RustParser.KW_IF);
			this.state = 1762;
			this.expression(0);
			this.state = 1763;
			this.blockExpression();
			this.state = 1770;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 231, this._ctx) ) {
			case 1:
				{
				this.state = 1764;
				this.match(RustParser.KW_ELSE);
				this.state = 1768;
				this._errHandler.sync(this);
				switch ( this._interp.adaptivePredict(this._input, 230, this._ctx) ) {
				case 1:
					{
					this.state = 1765;
					this.blockExpression();
					}
					break;
				case 2:
					{
					this.state = 1766;
					this.ifExpression();
					}
					break;
				case 3:
					{
					this.state = 1767;
					this.ifLetExpression();
					}
					break;
				}
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public ifLetExpression(): IfLetExpressionContext {
		let localctx: IfLetExpressionContext = new IfLetExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 228, RustParser.RULE_ifLetExpression);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1772;
			this.match(RustParser.KW_IF);
			this.state = 1773;
			this.match(RustParser.KW_LET);
			this.state = 1774;
			this.pattern();
			this.state = 1775;
			this.match(RustParser.EQ);
			this.state = 1776;
			this.expression(0);
			this.state = 1777;
			this.blockExpression();
			this.state = 1784;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 233, this._ctx) ) {
			case 1:
				{
				this.state = 1778;
				this.match(RustParser.KW_ELSE);
				this.state = 1782;
				this._errHandler.sync(this);
				switch ( this._interp.adaptivePredict(this._input, 232, this._ctx) ) {
				case 1:
					{
					this.state = 1779;
					this.blockExpression();
					}
					break;
				case 2:
					{
					this.state = 1780;
					this.ifExpression();
					}
					break;
				case 3:
					{
					this.state = 1781;
					this.ifLetExpression();
					}
					break;
				}
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public matchExpression(): MatchExpressionContext {
		let localctx: MatchExpressionContext = new MatchExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 230, RustParser.RULE_matchExpression);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1786;
			this.match(RustParser.KW_MATCH);
			this.state = 1787;
			this.expression(0);
			this.state = 1788;
			this.match(RustParser.LCURLYBRACE);
			this.state = 1792;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 234, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1789;
					this.innerAttribute();
					}
					}
				}
				this.state = 1794;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 234, this._ctx);
			}
			this.state = 1796;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1397752352) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 304070685) !== 0) || ((((_la - 88)) & ~0x1F) === 0 && ((1 << (_la - 88)) & 1094975495) !== 0) || ((((_la - 121)) & ~0x1F) === 0 && ((1 << (_la - 121)) & 161) !== 0)) {
				{
				this.state = 1795;
				this.matchArms();
				}
			}

			this.state = 1798;
			this.match(RustParser.RCURLYBRACE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public matchArms(): MatchArmsContext {
		let localctx: MatchArmsContext = new MatchArmsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 232, RustParser.RULE_matchArms);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1806;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 236, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1800;
					this.matchArm();
					this.state = 1801;
					this.match(RustParser.FATARROW);
					this.state = 1802;
					this.matchArmExpression();
					}
					}
				}
				this.state = 1808;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 236, this._ctx);
			}
			this.state = 1809;
			this.matchArm();
			this.state = 1810;
			this.match(RustParser.FATARROW);
			this.state = 1811;
			this.expression(0);
			this.state = 1813;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===115) {
				{
				this.state = 1812;
				this.match(RustParser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public matchArmExpression(): MatchArmExpressionContext {
		let localctx: MatchArmExpressionContext = new MatchArmExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 234, RustParser.RULE_matchArmExpression);
		let _la: number;
		try {
			this.state = 1822;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 239, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1815;
				this.expression(0);
				this.state = 1816;
				this.match(RustParser.COMMA);
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1818;
				this.expressionWithBlock();
				this.state = 1820;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===115) {
					{
					this.state = 1819;
					this.match(RustParser.COMMA);
					}
				}

				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public matchArm(): MatchArmContext {
		let localctx: MatchArmContext = new MatchArmContext(this, this._ctx, this.state);
		this.enterRule(localctx, 236, RustParser.RULE_matchArm);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1827;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 1824;
				this.outerAttribute();
				}
				}
				this.state = 1829;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 1830;
			this.pattern();
			this.state = 1832;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===12) {
				{
				this.state = 1831;
				this.matchArmGuard();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public matchArmGuard(): MatchArmGuardContext {
		let localctx: MatchArmGuardContext = new MatchArmGuardContext(this, this._ctx, this.state);
		this.enterRule(localctx, 238, RustParser.RULE_matchArmGuard);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1834;
			this.match(RustParser.KW_IF);
			this.state = 1835;
			this.expression(0);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public pattern(): PatternContext {
		let localctx: PatternContext = new PatternContext(this, this._ctx, this.state);
		this.enterRule(localctx, 240, RustParser.RULE_pattern);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1838;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===89) {
				{
				this.state = 1837;
				this.match(RustParser.OR);
				}
			}

			this.state = 1840;
			this.patternNoTopAlt();
			this.state = 1845;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 243, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1841;
					this.match(RustParser.OR);
					this.state = 1842;
					this.patternNoTopAlt();
					}
					}
				}
				this.state = 1847;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 243, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public patternNoTopAlt(): PatternNoTopAltContext {
		let localctx: PatternNoTopAltContext = new PatternNoTopAltContext(this, this._ctx, this.state);
		this.enterRule(localctx, 242, RustParser.RULE_patternNoTopAlt);
		try {
			this.state = 1850;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 244, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1848;
				this.patternWithoutRange();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1849;
				this.rangePattern();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public patternWithoutRange(): PatternWithoutRangeContext {
		let localctx: PatternWithoutRangeContext = new PatternWithoutRangeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 244, RustParser.RULE_patternWithoutRange);
		try {
			this.state = 1864;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 245, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1852;
				this.literalPattern();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1853;
				this.identifierPattern();
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 1854;
				this.wildcardPattern();
				}
				break;
			case 4:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 1855;
				this.restPattern();
				}
				break;
			case 5:
				this.enterOuterAlt(localctx, 5);
				{
				this.state = 1856;
				this.referencePattern();
				}
				break;
			case 6:
				this.enterOuterAlt(localctx, 6);
				{
				this.state = 1857;
				this.structPattern();
				}
				break;
			case 7:
				this.enterOuterAlt(localctx, 7);
				{
				this.state = 1858;
				this.tupleStructPattern();
				}
				break;
			case 8:
				this.enterOuterAlt(localctx, 8);
				{
				this.state = 1859;
				this.tuplePattern();
				}
				break;
			case 9:
				this.enterOuterAlt(localctx, 9);
				{
				this.state = 1860;
				this.groupedPattern();
				}
				break;
			case 10:
				this.enterOuterAlt(localctx, 10);
				{
				this.state = 1861;
				this.slicePattern();
				}
				break;
			case 11:
				this.enterOuterAlt(localctx, 11);
				{
				this.state = 1862;
				this.pathPattern();
				}
				break;
			case 12:
				this.enterOuterAlt(localctx, 12);
				{
				this.state = 1863;
				this.macroInvocation();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public literalPattern(): LiteralPatternContext {
		let localctx: LiteralPatternContext = new LiteralPatternContext(this, this._ctx, this.state);
		this.enterRule(localctx, 246, RustParser.RULE_literalPattern);
		let _la: number;
		try {
			this.state = 1882;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 248, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1866;
				this.match(RustParser.KW_TRUE);
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1867;
				this.match(RustParser.KW_FALSE);
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 1868;
				this.match(RustParser.CHAR_LITERAL);
				}
				break;
			case 4:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 1869;
				this.match(RustParser.BYTE_LITERAL);
				}
				break;
			case 5:
				this.enterOuterAlt(localctx, 5);
				{
				this.state = 1870;
				this.match(RustParser.STRING_LITERAL);
				}
				break;
			case 6:
				this.enterOuterAlt(localctx, 6);
				{
				this.state = 1871;
				this.match(RustParser.RAW_STRING_LITERAL);
				}
				break;
			case 7:
				this.enterOuterAlt(localctx, 7);
				{
				this.state = 1872;
				this.match(RustParser.BYTE_STRING_LITERAL);
				}
				break;
			case 8:
				this.enterOuterAlt(localctx, 8);
				{
				this.state = 1873;
				this.match(RustParser.RAW_BYTE_STRING_LITERAL);
				}
				break;
			case 9:
				this.enterOuterAlt(localctx, 9);
				{
				this.state = 1875;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===82) {
					{
					this.state = 1874;
					this.match(RustParser.MINUS);
					}
				}

				this.state = 1877;
				this.match(RustParser.INTEGER_LITERAL);
				}
				break;
			case 10:
				this.enterOuterAlt(localctx, 10);
				{
				this.state = 1879;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===82) {
					{
					this.state = 1878;
					this.match(RustParser.MINUS);
					}
				}

				this.state = 1881;
				this.match(RustParser.FLOAT_LITERAL);
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public identifierPattern(): IdentifierPatternContext {
		let localctx: IdentifierPatternContext = new IdentifierPatternContext(this, this._ctx, this.state);
		this.enterRule(localctx, 248, RustParser.RULE_identifierPattern);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1885;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===22) {
				{
				this.state = 1884;
				this.match(RustParser.KW_REF);
				}
			}

			this.state = 1888;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===20) {
				{
				this.state = 1887;
				this.match(RustParser.KW_MUT);
				}
			}

			this.state = 1890;
			this.identifier();
			this.state = 1893;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===109) {
				{
				this.state = 1891;
				this.match(RustParser.AT);
				this.state = 1892;
				this.pattern();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public wildcardPattern(): WildcardPatternContext {
		let localctx: WildcardPatternContext = new WildcardPatternContext(this, this._ctx, this.state);
		this.enterRule(localctx, 250, RustParser.RULE_wildcardPattern);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1895;
			this.match(RustParser.UNDERSCORE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public restPattern(): RestPatternContext {
		let localctx: RestPatternContext = new RestPatternContext(this, this._ctx, this.state);
		this.enterRule(localctx, 252, RustParser.RULE_restPattern);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1897;
			this.match(RustParser.DOTDOT);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public rangePattern(): RangePatternContext {
		let localctx: RangePatternContext = new RangePatternContext(this, this._ctx, this.state);
		this.enterRule(localctx, 254, RustParser.RULE_rangePattern);
		try {
			this.state = 1910;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 252, this._ctx) ) {
			case 1:
				localctx = new InclusiveRangePatternContext(this, localctx);
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1899;
				this.rangePatternBound();
				this.state = 1900;
				this.match(RustParser.DOTDOTEQ);
				this.state = 1901;
				this.rangePatternBound();
				}
				break;
			case 2:
				localctx = new HalfOpenRangePatternContext(this, localctx);
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1903;
				this.rangePatternBound();
				this.state = 1904;
				this.match(RustParser.DOTDOT);
				}
				break;
			case 3:
				localctx = new ObsoleteRangePatternContext(this, localctx);
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 1906;
				this.rangePatternBound();
				this.state = 1907;
				this.match(RustParser.DOTDOTDOT);
				this.state = 1908;
				this.rangePatternBound();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public rangePatternBound(): RangePatternBoundContext {
		let localctx: RangePatternBoundContext = new RangePatternBoundContext(this, this._ctx, this.state);
		this.enterRule(localctx, 256, RustParser.RULE_rangePatternBound);
		let _la: number;
		try {
			this.state = 1923;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 255, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1912;
				this.match(RustParser.CHAR_LITERAL);
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1913;
				this.match(RustParser.BYTE_LITERAL);
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 1915;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===82) {
					{
					this.state = 1914;
					this.match(RustParser.MINUS);
					}
				}

				this.state = 1917;
				this.match(RustParser.INTEGER_LITERAL);
				}
				break;
			case 4:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 1919;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===82) {
					{
					this.state = 1918;
					this.match(RustParser.MINUS);
					}
				}

				this.state = 1921;
				this.match(RustParser.FLOAT_LITERAL);
				}
				break;
			case 5:
				this.enterOuterAlt(localctx, 5);
				{
				this.state = 1922;
				this.pathPattern();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public referencePattern(): ReferencePatternContext {
		let localctx: ReferencePatternContext = new ReferencePatternContext(this, this._ctx, this.state);
		this.enterRule(localctx, 258, RustParser.RULE_referencePattern);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1925;
			_la = this._input.LA(1);
			if(!(_la===88 || _la===90)) {
			this._errHandler.recoverInline(this);
			}
			else {
				this._errHandler.reportMatch(this);
			    this.consume();
			}
			this.state = 1927;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 256, this._ctx) ) {
			case 1:
				{
				this.state = 1926;
				this.match(RustParser.KW_MUT);
				}
				break;
			}
			this.state = 1929;
			this.patternWithoutRange();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structPattern(): StructPatternContext {
		let localctx: StructPatternContext = new StructPatternContext(this, this._ctx, this.state);
		this.enterRule(localctx, 260, RustParser.RULE_structPattern);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1931;
			this.pathInExpression();
			this.state = 1932;
			this.match(RustParser.LCURLYBRACE);
			this.state = 1934;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===20 || _la===22 || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 1048601) !== 0) || _la===112 || _la===121) {
				{
				this.state = 1933;
				this.structPatternElements();
				}
			}

			this.state = 1936;
			this.match(RustParser.RCURLYBRACE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structPatternElements(): StructPatternElementsContext {
		let localctx: StructPatternElementsContext = new StructPatternElementsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 262, RustParser.RULE_structPatternElements);
		let _la: number;
		try {
			this.state = 1946;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 260, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 1938;
				this.structPatternFields();
				this.state = 1943;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===115) {
					{
					this.state = 1939;
					this.match(RustParser.COMMA);
					this.state = 1941;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
					if (_la===112 || _la===121) {
						{
						this.state = 1940;
						this.structPatternEtCetera();
						}
					}

					}
				}

				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 1945;
				this.structPatternEtCetera();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structPatternFields(): StructPatternFieldsContext {
		let localctx: StructPatternFieldsContext = new StructPatternFieldsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 264, RustParser.RULE_structPatternFields);
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1948;
			this.structPatternField();
			this.state = 1953;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 261, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1949;
					this.match(RustParser.COMMA);
					this.state = 1950;
					this.structPatternField();
					}
					}
				}
				this.state = 1955;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 261, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structPatternField(): StructPatternFieldContext {
		let localctx: StructPatternFieldContext = new StructPatternFieldContext(this, this._ctx, this.state);
		this.enterRule(localctx, 266, RustParser.RULE_structPatternField);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1959;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 1956;
				this.outerAttribute();
				}
				}
				this.state = 1961;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 1977;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 265, this._ctx) ) {
			case 1:
				{
				this.state = 1962;
				this.tupleIndex();
				this.state = 1963;
				this.match(RustParser.COLON);
				this.state = 1964;
				this.pattern();
				}
				break;
			case 2:
				{
				this.state = 1966;
				this.identifier();
				this.state = 1967;
				this.match(RustParser.COLON);
				this.state = 1968;
				this.pattern();
				}
				break;
			case 3:
				{
				this.state = 1971;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===22) {
					{
					this.state = 1970;
					this.match(RustParser.KW_REF);
					}
				}

				this.state = 1974;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===20) {
					{
					this.state = 1973;
					this.match(RustParser.KW_MUT);
					}
				}

				this.state = 1976;
				this.identifier();
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public structPatternEtCetera(): StructPatternEtCeteraContext {
		let localctx: StructPatternEtCeteraContext = new StructPatternEtCeteraContext(this, this._ctx, this.state);
		this.enterRule(localctx, 268, RustParser.RULE_structPatternEtCetera);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1982;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 1979;
				this.outerAttribute();
				}
				}
				this.state = 1984;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 1985;
			this.match(RustParser.DOTDOT);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public tupleStructPattern(): TupleStructPatternContext {
		let localctx: TupleStructPatternContext = new TupleStructPatternContext(this, this._ctx, this.state);
		this.enterRule(localctx, 270, RustParser.RULE_tupleStructPattern);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1987;
			this.pathInExpression();
			this.state = 1988;
			this.match(RustParser.LPAREN);
			this.state = 1990;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1397752352) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 304070685) !== 0) || ((((_la - 88)) & ~0x1F) === 0 && ((1 << (_la - 88)) & 1094975495) !== 0) || _la===126 || _la===128) {
				{
				this.state = 1989;
				this.tupleStructItems();
				}
			}

			this.state = 1992;
			this.match(RustParser.RPAREN);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public tupleStructItems(): TupleStructItemsContext {
		let localctx: TupleStructItemsContext = new TupleStructItemsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 272, RustParser.RULE_tupleStructItems);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 1994;
			this.pattern();
			this.state = 1999;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 268, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1995;
					this.match(RustParser.COMMA);
					this.state = 1996;
					this.pattern();
					}
					}
				}
				this.state = 2001;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 268, this._ctx);
			}
			this.state = 2003;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===115) {
				{
				this.state = 2002;
				this.match(RustParser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public tuplePattern(): TuplePatternContext {
		let localctx: TuplePatternContext = new TuplePatternContext(this, this._ctx, this.state);
		this.enterRule(localctx, 274, RustParser.RULE_tuplePattern);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2005;
			this.match(RustParser.LPAREN);
			this.state = 2007;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1397752352) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 304070685) !== 0) || ((((_la - 88)) & ~0x1F) === 0 && ((1 << (_la - 88)) & 1094975495) !== 0) || _la===126 || _la===128) {
				{
				this.state = 2006;
				this.tuplePatternItems();
				}
			}

			this.state = 2009;
			this.match(RustParser.RPAREN);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public tuplePatternItems(): TuplePatternItemsContext {
		let localctx: TuplePatternItemsContext = new TuplePatternItemsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 276, RustParser.RULE_tuplePatternItems);
		let _la: number;
		try {
			let _alt: number;
			this.state = 2025;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 273, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 2011;
				this.pattern();
				this.state = 2012;
				this.match(RustParser.COMMA);
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 2014;
				this.restPattern();
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 2015;
				this.pattern();
				this.state = 2018;
				this._errHandler.sync(this);
				_alt = 1;
				do {
					switch (_alt) {
					case 1:
						{
						{
						this.state = 2016;
						this.match(RustParser.COMMA);
						this.state = 2017;
						this.pattern();
						}
						}
						break;
					default:
						throw new NoViableAltException(this);
					}
					this.state = 2020;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 271, this._ctx);
				} while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER);
				this.state = 2023;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===115) {
					{
					this.state = 2022;
					this.match(RustParser.COMMA);
					}
				}

				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public groupedPattern(): GroupedPatternContext {
		let localctx: GroupedPatternContext = new GroupedPatternContext(this, this._ctx, this.state);
		this.enterRule(localctx, 278, RustParser.RULE_groupedPattern);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2027;
			this.match(RustParser.LPAREN);
			this.state = 2028;
			this.pattern();
			this.state = 2029;
			this.match(RustParser.RPAREN);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public slicePattern(): SlicePatternContext {
		let localctx: SlicePatternContext = new SlicePatternContext(this, this._ctx, this.state);
		this.enterRule(localctx, 280, RustParser.RULE_slicePattern);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2031;
			this.match(RustParser.LSQUAREBRACKET);
			this.state = 2033;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1397752352) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 304070685) !== 0) || ((((_la - 88)) & ~0x1F) === 0 && ((1 << (_la - 88)) & 1094975495) !== 0) || _la===126 || _la===128) {
				{
				this.state = 2032;
				this.slicePatternItems();
				}
			}

			this.state = 2035;
			this.match(RustParser.RSQUAREBRACKET);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public slicePatternItems(): SlicePatternItemsContext {
		let localctx: SlicePatternItemsContext = new SlicePatternItemsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 282, RustParser.RULE_slicePatternItems);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2037;
			this.pattern();
			this.state = 2042;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 275, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 2038;
					this.match(RustParser.COMMA);
					this.state = 2039;
					this.pattern();
					}
					}
				}
				this.state = 2044;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 275, this._ctx);
			}
			this.state = 2046;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===115) {
				{
				this.state = 2045;
				this.match(RustParser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public pathPattern(): PathPatternContext {
		let localctx: PathPatternContext = new PathPatternContext(this, this._ctx, this.state);
		this.enterRule(localctx, 284, RustParser.RULE_pathPattern);
		try {
			this.state = 2050;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 5:
			case 24:
			case 25:
			case 28:
			case 54:
			case 56:
			case 57:
			case 58:
			case 118:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 2048;
				this.pathInExpression();
				}
				break;
			case 106:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 2049;
				this.qualifiedPathInExpression();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public type_(): Type_Context {
		let localctx: Type_Context = new Type_Context(this, this._ctx, this.state);
		this.enterRule(localctx, 286, RustParser.RULE_type_);
		try {
			this.state = 2055;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 278, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 2052;
				this.typeNoBounds();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 2053;
				this.implTraitType();
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 2054;
				this.traitObjectType();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public typeNoBounds(): TypeNoBoundsContext {
		let localctx: TypeNoBoundsContext = new TypeNoBoundsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 288, RustParser.RULE_typeNoBounds);
		try {
			this.state = 2071;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 279, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 2057;
				this.parenthesizedType();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 2058;
				this.implTraitTypeOneBound();
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 2059;
				this.traitObjectTypeOneBound();
				}
				break;
			case 4:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 2060;
				this.typePath();
				}
				break;
			case 5:
				this.enterOuterAlt(localctx, 5);
				{
				this.state = 2061;
				this.tupleType();
				}
				break;
			case 6:
				this.enterOuterAlt(localctx, 6);
				{
				this.state = 2062;
				this.neverType();
				}
				break;
			case 7:
				this.enterOuterAlt(localctx, 7);
				{
				this.state = 2063;
				this.rawPointerType();
				}
				break;
			case 8:
				this.enterOuterAlt(localctx, 8);
				{
				this.state = 2064;
				this.referenceType();
				}
				break;
			case 9:
				this.enterOuterAlt(localctx, 9);
				{
				this.state = 2065;
				this.arrayType();
				}
				break;
			case 10:
				this.enterOuterAlt(localctx, 10);
				{
				this.state = 2066;
				this.sliceType();
				}
				break;
			case 11:
				this.enterOuterAlt(localctx, 11);
				{
				this.state = 2067;
				this.inferredType();
				}
				break;
			case 12:
				this.enterOuterAlt(localctx, 12);
				{
				this.state = 2068;
				this.qualifiedPathInType();
				}
				break;
			case 13:
				this.enterOuterAlt(localctx, 13);
				{
				this.state = 2069;
				this.bareFunctionType();
				}
				break;
			case 14:
				this.enterOuterAlt(localctx, 14);
				{
				this.state = 2070;
				this.macroInvocation();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public parenthesizedType(): ParenthesizedTypeContext {
		let localctx: ParenthesizedTypeContext = new ParenthesizedTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 290, RustParser.RULE_parenthesizedType);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2073;
			this.match(RustParser.LPAREN);
			this.state = 2074;
			this.type_();
			this.state = 2075;
			this.match(RustParser.RPAREN);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public neverType(): NeverTypeContext {
		let localctx: NeverTypeContext = new NeverTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 292, RustParser.RULE_neverType);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2077;
			this.match(RustParser.NOT);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public tupleType(): TupleTypeContext {
		let localctx: TupleTypeContext = new TupleTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 294, RustParser.RULE_tupleType);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2079;
			this.match(RustParser.LPAREN);
			this.state = 2090;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 318778656) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 132120641) !== 0) || ((((_la - 80)) & ~0x1F) === 0 && ((1 << (_la - 80)) & 1140852105) !== 0) || ((((_la - 118)) & ~0x1F) === 0 && ((1 << (_la - 118)) & 1313) !== 0)) {
				{
				this.state = 2083;
				this._errHandler.sync(this);
				_alt = 1;
				do {
					switch (_alt) {
					case 1:
						{
						{
						this.state = 2080;
						this.type_();
						this.state = 2081;
						this.match(RustParser.COMMA);
						}
						}
						break;
					default:
						throw new NoViableAltException(this);
					}
					this.state = 2085;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 280, this._ctx);
				} while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER);
				this.state = 2088;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 318778656) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 132120641) !== 0) || ((((_la - 80)) & ~0x1F) === 0 && ((1 << (_la - 80)) & 1140852105) !== 0) || ((((_la - 118)) & ~0x1F) === 0 && ((1 << (_la - 118)) & 1313) !== 0)) {
					{
					this.state = 2087;
					this.type_();
					}
				}

				}
			}

			this.state = 2092;
			this.match(RustParser.RPAREN);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public arrayType(): ArrayTypeContext {
		let localctx: ArrayTypeContext = new ArrayTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 296, RustParser.RULE_arrayType);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2094;
			this.match(RustParser.LSQUAREBRACKET);
			this.state = 2095;
			this.type_();
			this.state = 2096;
			this.match(RustParser.SEMI);
			this.state = 2097;
			this.expression(0);
			this.state = 2098;
			this.match(RustParser.RSQUAREBRACKET);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public sliceType(): SliceTypeContext {
		let localctx: SliceTypeContext = new SliceTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 298, RustParser.RULE_sliceType);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2100;
			this.match(RustParser.LSQUAREBRACKET);
			this.state = 2101;
			this.type_();
			this.state = 2102;
			this.match(RustParser.RSQUAREBRACKET);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public referenceType(): ReferenceTypeContext {
		let localctx: ReferenceTypeContext = new ReferenceTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 300, RustParser.RULE_referenceType);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2104;
			_la = this._input.LA(1);
			if(!(_la===88 || _la===90)) {
			this._errHandler.recoverInline(this);
			}
			else {
				this._errHandler.reportMatch(this);
			    this.consume();
			}
			this.state = 2106;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (((((_la - 53)) & ~0x1F) === 0 && ((1 << (_la - 53)) & 134217733) !== 0)) {
				{
				this.state = 2105;
				this.lifetime();
				}
			}

			this.state = 2109;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===20) {
				{
				this.state = 2108;
				this.match(RustParser.KW_MUT);
				}
			}

			this.state = 2111;
			this.typeNoBounds();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public rawPointerType(): RawPointerTypeContext {
		let localctx: RawPointerTypeContext = new RawPointerTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 302, RustParser.RULE_rawPointerType);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2113;
			this.match(RustParser.STAR);
			this.state = 2114;
			_la = this._input.LA(1);
			if(!(_la===3 || _la===20)) {
			this._errHandler.recoverInline(this);
			}
			else {
				this._errHandler.reportMatch(this);
			    this.consume();
			}
			this.state = 2115;
			this.typeNoBounds();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public bareFunctionType(): BareFunctionTypeContext {
		let localctx: BareFunctionTypeContext = new BareFunctionTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 304, RustParser.RULE_bareFunctionType);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2118;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===11) {
				{
				this.state = 2117;
				this.forLifetimes();
				}
			}

			this.state = 2120;
			this.functionTypeQualifiers();
			this.state = 2121;
			this.match(RustParser.KW_FN);
			this.state = 2122;
			this.match(RustParser.LPAREN);
			this.state = 2124;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 318778656) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 132120641) !== 0) || ((((_la - 80)) & ~0x1F) === 0 && ((1 << (_la - 80)) & 1140852105) !== 0) || ((((_la - 118)) & ~0x1F) === 0 && ((1 << (_la - 118)) & 1321) !== 0)) {
				{
				this.state = 2123;
				this.functionParametersMaybeNamedVariadic();
				}
			}

			this.state = 2126;
			this.match(RustParser.RPAREN);
			this.state = 2128;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 287, this._ctx) ) {
			case 1:
				{
				this.state = 2127;
				this.bareFunctionReturnType();
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public functionTypeQualifiers(): FunctionTypeQualifiersContext {
		let localctx: FunctionTypeQualifiersContext = new FunctionTypeQualifiersContext(this, this._ctx, this.state);
		this.enterRule(localctx, 306, RustParser.RULE_functionTypeQualifiers);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2131;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===32) {
				{
				this.state = 2130;
				this.match(RustParser.KW_UNSAFE);
				}
			}

			this.state = 2137;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===8) {
				{
				this.state = 2133;
				this.match(RustParser.KW_EXTERN);
				this.state = 2135;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===69 || _la===70) {
					{
					this.state = 2134;
					this.abi();
					}
				}

				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public bareFunctionReturnType(): BareFunctionReturnTypeContext {
		let localctx: BareFunctionReturnTypeContext = new BareFunctionReturnTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 308, RustParser.RULE_bareFunctionReturnType);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2139;
			this.match(RustParser.RARROW);
			this.state = 2140;
			this.typeNoBounds();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public functionParametersMaybeNamedVariadic(): FunctionParametersMaybeNamedVariadicContext {
		let localctx: FunctionParametersMaybeNamedVariadicContext = new FunctionParametersMaybeNamedVariadicContext(this, this._ctx, this.state);
		this.enterRule(localctx, 310, RustParser.RULE_functionParametersMaybeNamedVariadic);
		try {
			this.state = 2144;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 291, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 2142;
				this.maybeNamedFunctionParameters();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 2143;
				this.maybeNamedFunctionParametersVariadic();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public maybeNamedFunctionParameters(): MaybeNamedFunctionParametersContext {
		let localctx: MaybeNamedFunctionParametersContext = new MaybeNamedFunctionParametersContext(this, this._ctx, this.state);
		this.enterRule(localctx, 312, RustParser.RULE_maybeNamedFunctionParameters);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2146;
			this.maybeNamedParam();
			this.state = 2151;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 292, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 2147;
					this.match(RustParser.COMMA);
					this.state = 2148;
					this.maybeNamedParam();
					}
					}
				}
				this.state = 2153;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 292, this._ctx);
			}
			this.state = 2155;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===115) {
				{
				this.state = 2154;
				this.match(RustParser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public maybeNamedParam(): MaybeNamedParamContext {
		let localctx: MaybeNamedParamContext = new MaybeNamedParamContext(this, this._ctx, this.state);
		this.enterRule(localctx, 314, RustParser.RULE_maybeNamedParam);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2160;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 2157;
				this.outerAttribute();
				}
				}
				this.state = 2162;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 2168;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 296, this._ctx) ) {
			case 1:
				{
				this.state = 2165;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 54:
				case 57:
				case 58:
					{
					this.state = 2163;
					this.identifier();
					}
					break;
				case 110:
					{
					this.state = 2164;
					this.match(RustParser.UNDERSCORE);
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				this.state = 2167;
				this.match(RustParser.COLON);
				}
				break;
			}
			this.state = 2170;
			this.type_();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public maybeNamedFunctionParametersVariadic(): MaybeNamedFunctionParametersVariadicContext {
		let localctx: MaybeNamedFunctionParametersVariadicContext = new MaybeNamedFunctionParametersVariadicContext(this, this._ctx, this.state);
		this.enterRule(localctx, 316, RustParser.RULE_maybeNamedFunctionParametersVariadic);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2177;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 297, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 2172;
					this.maybeNamedParam();
					this.state = 2173;
					this.match(RustParser.COMMA);
					}
					}
				}
				this.state = 2179;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 297, this._ctx);
			}
			this.state = 2180;
			this.maybeNamedParam();
			this.state = 2181;
			this.match(RustParser.COMMA);
			this.state = 2185;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la===121) {
				{
				{
				this.state = 2182;
				this.outerAttribute();
				}
				}
				this.state = 2187;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 2188;
			this.match(RustParser.DOTDOTDOT);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public traitObjectType(): TraitObjectTypeContext {
		let localctx: TraitObjectTypeContext = new TraitObjectTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 318, RustParser.RULE_traitObjectType);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2191;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===38) {
				{
				this.state = 2190;
				this.match(RustParser.KW_DYN);
				}
			}

			this.state = 2193;
			this.typeParamBounds();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public traitObjectTypeOneBound(): TraitObjectTypeOneBoundContext {
		let localctx: TraitObjectTypeOneBoundContext = new TraitObjectTypeOneBoundContext(this, this._ctx, this.state);
		this.enterRule(localctx, 320, RustParser.RULE_traitObjectTypeOneBound);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2196;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===38) {
				{
				this.state = 2195;
				this.match(RustParser.KW_DYN);
				}
			}

			this.state = 2198;
			this.traitBound();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public implTraitType(): ImplTraitTypeContext {
		let localctx: ImplTraitTypeContext = new ImplTraitTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 322, RustParser.RULE_implTraitType);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2200;
			this.match(RustParser.KW_IMPL);
			this.state = 2201;
			this.typeParamBounds();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public implTraitTypeOneBound(): ImplTraitTypeOneBoundContext {
		let localctx: ImplTraitTypeOneBoundContext = new ImplTraitTypeOneBoundContext(this, this._ctx, this.state);
		this.enterRule(localctx, 324, RustParser.RULE_implTraitTypeOneBound);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2203;
			this.match(RustParser.KW_IMPL);
			this.state = 2204;
			this.traitBound();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public inferredType(): InferredTypeContext {
		let localctx: InferredTypeContext = new InferredTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 326, RustParser.RULE_inferredType);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2206;
			this.match(RustParser.UNDERSCORE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public typeParamBounds(): TypeParamBoundsContext {
		let localctx: TypeParamBoundsContext = new TypeParamBoundsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 328, RustParser.RULE_typeParamBounds);
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2208;
			this.typeParamBound();
			this.state = 2213;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 301, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 2209;
					this.match(RustParser.PLUS);
					this.state = 2210;
					this.typeParamBound();
					}
					}
				}
				this.state = 2215;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 301, this._ctx);
			}
			this.state = 2217;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 302, this._ctx) ) {
			case 1:
				{
				this.state = 2216;
				this.match(RustParser.PLUS);
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public typeParamBound(): TypeParamBoundContext {
		let localctx: TypeParamBoundContext = new TypeParamBoundContext(this, this._ctx, this.state);
		this.enterRule(localctx, 330, RustParser.RULE_typeParamBound);
		try {
			this.state = 2221;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 53:
			case 55:
			case 80:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 2219;
				this.lifetime();
				}
				break;
			case 5:
			case 11:
			case 24:
			case 25:
			case 28:
			case 54:
			case 56:
			case 57:
			case 58:
			case 118:
			case 123:
			case 128:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 2220;
				this.traitBound();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public traitBound(): TraitBoundContext {
		let localctx: TraitBoundContext = new TraitBoundContext(this, this._ctx, this.state);
		this.enterRule(localctx, 332, RustParser.RULE_traitBound);
		let _la: number;
		try {
			this.state = 2240;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 5:
			case 11:
			case 24:
			case 25:
			case 28:
			case 54:
			case 56:
			case 57:
			case 58:
			case 118:
			case 123:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 2224;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===123) {
					{
					this.state = 2223;
					this.match(RustParser.QUESTION);
					}
				}

				this.state = 2227;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===11) {
					{
					this.state = 2226;
					this.forLifetimes();
					}
				}

				this.state = 2229;
				this.typePath();
				}
				break;
			case 128:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 2230;
				this.match(RustParser.LPAREN);
				this.state = 2232;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===123) {
					{
					this.state = 2231;
					this.match(RustParser.QUESTION);
					}
				}

				this.state = 2235;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===11) {
					{
					this.state = 2234;
					this.forLifetimes();
					}
				}

				this.state = 2237;
				this.typePath();
				this.state = 2238;
				this.match(RustParser.RPAREN);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public lifetimeBounds(): LifetimeBoundsContext {
		let localctx: LifetimeBoundsContext = new LifetimeBoundsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 334, RustParser.RULE_lifetimeBounds);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2247;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 309, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 2242;
					this.lifetime();
					this.state = 2243;
					this.match(RustParser.PLUS);
					}
					}
				}
				this.state = 2249;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 309, this._ctx);
			}
			this.state = 2251;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (((((_la - 53)) & ~0x1F) === 0 && ((1 << (_la - 53)) & 134217733) !== 0)) {
				{
				this.state = 2250;
				this.lifetime();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public lifetime(): LifetimeContext {
		let localctx: LifetimeContext = new LifetimeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 336, RustParser.RULE_lifetime);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2253;
			_la = this._input.LA(1);
			if(!(((((_la - 53)) & ~0x1F) === 0 && ((1 << (_la - 53)) & 134217733) !== 0))) {
			this._errHandler.recoverInline(this);
			}
			else {
				this._errHandler.reportMatch(this);
			    this.consume();
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public simplePath(): SimplePathContext {
		let localctx: SimplePathContext = new SimplePathContext(this, this._ctx, this.state);
		this.enterRule(localctx, 338, RustParser.RULE_simplePath);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2256;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===118) {
				{
				this.state = 2255;
				this.match(RustParser.PATHSEP);
				}
			}

			this.state = 2258;
			this.simplePathSegment();
			this.state = 2263;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 312, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 2259;
					this.match(RustParser.PATHSEP);
					this.state = 2260;
					this.simplePathSegment();
					}
					}
				}
				this.state = 2265;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 312, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public simplePathSegment(): SimplePathSegmentContext {
		let localctx: SimplePathSegmentContext = new SimplePathSegmentContext(this, this._ctx, this.state);
		this.enterRule(localctx, 340, RustParser.RULE_simplePathSegment);
		try {
			this.state = 2271;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 54:
			case 57:
			case 58:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 2266;
				this.identifier();
				}
				break;
			case 28:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 2267;
				this.match(RustParser.KW_SUPER);
				}
				break;
			case 24:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 2268;
				this.match(RustParser.KW_SELFVALUE);
				}
				break;
			case 5:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 2269;
				this.match(RustParser.KW_CRATE);
				}
				break;
			case 56:
				this.enterOuterAlt(localctx, 5);
				{
				this.state = 2270;
				this.match(RustParser.KW_DOLLARCRATE);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public pathInExpression(): PathInExpressionContext {
		let localctx: PathInExpressionContext = new PathInExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 342, RustParser.RULE_pathInExpression);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2274;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===118) {
				{
				this.state = 2273;
				this.match(RustParser.PATHSEP);
				}
			}

			this.state = 2276;
			this.pathExprSegment();
			this.state = 2281;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 315, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 2277;
					this.match(RustParser.PATHSEP);
					this.state = 2278;
					this.pathExprSegment();
					}
					}
				}
				this.state = 2283;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 315, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public pathExprSegment(): PathExprSegmentContext {
		let localctx: PathExprSegmentContext = new PathExprSegmentContext(this, this._ctx, this.state);
		this.enterRule(localctx, 344, RustParser.RULE_pathExprSegment);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2284;
			this.pathIdentSegment();
			this.state = 2287;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 316, this._ctx) ) {
			case 1:
				{
				this.state = 2285;
				this.match(RustParser.PATHSEP);
				this.state = 2286;
				this.genericArgs();
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public pathIdentSegment(): PathIdentSegmentContext {
		let localctx: PathIdentSegmentContext = new PathIdentSegmentContext(this, this._ctx, this.state);
		this.enterRule(localctx, 346, RustParser.RULE_pathIdentSegment);
		try {
			this.state = 2295;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 54:
			case 57:
			case 58:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 2289;
				this.identifier();
				}
				break;
			case 28:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 2290;
				this.match(RustParser.KW_SUPER);
				}
				break;
			case 24:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 2291;
				this.match(RustParser.KW_SELFVALUE);
				}
				break;
			case 25:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 2292;
				this.match(RustParser.KW_SELFTYPE);
				}
				break;
			case 5:
				this.enterOuterAlt(localctx, 5);
				{
				this.state = 2293;
				this.match(RustParser.KW_CRATE);
				}
				break;
			case 56:
				this.enterOuterAlt(localctx, 6);
				{
				this.state = 2294;
				this.match(RustParser.KW_DOLLARCRATE);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public genericArgs(): GenericArgsContext {
		let localctx: GenericArgsContext = new GenericArgsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 348, RustParser.RULE_genericArgs);
		let _la: number;
		try {
			let _alt: number;
			this.state = 2340;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 325, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 2297;
				this.match(RustParser.LT);
				this.state = 2298;
				this.match(RustParser.GT);
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 2299;
				this.match(RustParser.LT);
				this.state = 2300;
				this.genericArgsLifetimes();
				this.state = 2303;
				this._errHandler.sync(this);
				switch ( this._interp.adaptivePredict(this._input, 318, this._ctx) ) {
				case 1:
					{
					this.state = 2301;
					this.match(RustParser.COMMA);
					this.state = 2302;
					this.genericArgsTypes();
					}
					break;
				}
				this.state = 2307;
				this._errHandler.sync(this);
				switch ( this._interp.adaptivePredict(this._input, 319, this._ctx) ) {
				case 1:
					{
					this.state = 2305;
					this.match(RustParser.COMMA);
					this.state = 2306;
					this.genericArgsBindings();
					}
					break;
				}
				this.state = 2310;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===115) {
					{
					this.state = 2309;
					this.match(RustParser.COMMA);
					}
				}

				this.state = 2312;
				this.match(RustParser.GT);
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 2314;
				this.match(RustParser.LT);
				this.state = 2315;
				this.genericArgsTypes();
				this.state = 2318;
				this._errHandler.sync(this);
				switch ( this._interp.adaptivePredict(this._input, 321, this._ctx) ) {
				case 1:
					{
					this.state = 2316;
					this.match(RustParser.COMMA);
					this.state = 2317;
					this.genericArgsBindings();
					}
					break;
				}
				this.state = 2321;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===115) {
					{
					this.state = 2320;
					this.match(RustParser.COMMA);
					}
				}

				this.state = 2323;
				this.match(RustParser.GT);
				}
				break;
			case 4:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 2325;
				this.match(RustParser.LT);
				this.state = 2331;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 323, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 2326;
						this.genericArg();
						this.state = 2327;
						this.match(RustParser.COMMA);
						}
						}
					}
					this.state = 2333;
					this._errHandler.sync(this);
					_alt = this._interp.adaptivePredict(this._input, 323, this._ctx);
				}
				this.state = 2334;
				this.genericArg();
				this.state = 2336;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===115) {
					{
					this.state = 2335;
					this.match(RustParser.COMMA);
					}
				}

				this.state = 2338;
				this.match(RustParser.GT);
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public genericArg(): GenericArgContext {
		let localctx: GenericArgContext = new GenericArgContext(this, this._ctx, this.state);
		this.enterRule(localctx, 350, RustParser.RULE_genericArg);
		try {
			this.state = 2346;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 326, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 2342;
				this.lifetime();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 2343;
				this.type_();
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 2344;
				this.genericArgsConst();
				}
				break;
			case 4:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 2345;
				this.genericArgsBinding();
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public genericArgsConst(): GenericArgsConstContext {
		let localctx: GenericArgsConstContext = new GenericArgsConstContext(this, this._ctx, this.state);
		this.enterRule(localctx, 352, RustParser.RULE_genericArgsConst);
		let _la: number;
		try {
			this.state = 2354;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 124:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 2348;
				this.blockExpression();
				}
				break;
			case 9:
			case 30:
			case 68:
			case 69:
			case 70:
			case 71:
			case 72:
			case 73:
			case 74:
			case 79:
			case 82:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 2350;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la===82) {
					{
					this.state = 2349;
					this.match(RustParser.MINUS);
					}
				}

				this.state = 2352;
				this.literalExpression();
				}
				break;
			case 5:
			case 24:
			case 28:
			case 54:
			case 56:
			case 57:
			case 58:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 2353;
				this.simplePathSegment();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public genericArgsLifetimes(): GenericArgsLifetimesContext {
		let localctx: GenericArgsLifetimesContext = new GenericArgsLifetimesContext(this, this._ctx, this.state);
		this.enterRule(localctx, 354, RustParser.RULE_genericArgsLifetimes);
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2356;
			this.lifetime();
			this.state = 2361;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 329, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 2357;
					this.match(RustParser.COMMA);
					this.state = 2358;
					this.lifetime();
					}
					}
				}
				this.state = 2363;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 329, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public genericArgsTypes(): GenericArgsTypesContext {
		let localctx: GenericArgsTypesContext = new GenericArgsTypesContext(this, this._ctx, this.state);
		this.enterRule(localctx, 356, RustParser.RULE_genericArgsTypes);
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2364;
			this.type_();
			this.state = 2369;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 330, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 2365;
					this.match(RustParser.COMMA);
					this.state = 2366;
					this.type_();
					}
					}
				}
				this.state = 2371;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 330, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public genericArgsBindings(): GenericArgsBindingsContext {
		let localctx: GenericArgsBindingsContext = new GenericArgsBindingsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 358, RustParser.RULE_genericArgsBindings);
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2372;
			this.genericArgsBinding();
			this.state = 2377;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 331, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 2373;
					this.match(RustParser.COMMA);
					this.state = 2374;
					this.genericArgsBinding();
					}
					}
				}
				this.state = 2379;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 331, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public genericArgsBinding(): GenericArgsBindingContext {
		let localctx: GenericArgsBindingContext = new GenericArgsBindingContext(this, this._ctx, this.state);
		this.enterRule(localctx, 360, RustParser.RULE_genericArgsBinding);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2380;
			this.identifier();
			this.state = 2381;
			this.match(RustParser.EQ);
			this.state = 2382;
			this.type_();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public qualifiedPathInExpression(): QualifiedPathInExpressionContext {
		let localctx: QualifiedPathInExpressionContext = new QualifiedPathInExpressionContext(this, this._ctx, this.state);
		this.enterRule(localctx, 362, RustParser.RULE_qualifiedPathInExpression);
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2384;
			this.qualifiedPathType();
			this.state = 2387;
			this._errHandler.sync(this);
			_alt = 1;
			do {
				switch (_alt) {
				case 1:
					{
					{
					this.state = 2385;
					this.match(RustParser.PATHSEP);
					this.state = 2386;
					this.pathExprSegment();
					}
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				this.state = 2389;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 332, this._ctx);
			} while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public qualifiedPathType(): QualifiedPathTypeContext {
		let localctx: QualifiedPathTypeContext = new QualifiedPathTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 364, RustParser.RULE_qualifiedPathType);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2391;
			this.match(RustParser.LT);
			this.state = 2392;
			this.type_();
			this.state = 2395;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===1) {
				{
				this.state = 2393;
				this.match(RustParser.KW_AS);
				this.state = 2394;
				this.typePath();
				}
			}

			this.state = 2397;
			this.match(RustParser.GT);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public qualifiedPathInType(): QualifiedPathInTypeContext {
		let localctx: QualifiedPathInTypeContext = new QualifiedPathInTypeContext(this, this._ctx, this.state);
		this.enterRule(localctx, 366, RustParser.RULE_qualifiedPathInType);
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2399;
			this.qualifiedPathType();
			this.state = 2402;
			this._errHandler.sync(this);
			_alt = 1;
			do {
				switch (_alt) {
				case 1:
					{
					{
					this.state = 2400;
					this.match(RustParser.PATHSEP);
					this.state = 2401;
					this.typePathSegment();
					}
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				this.state = 2404;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 334, this._ctx);
			} while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public typePath(): TypePathContext {
		let localctx: TypePathContext = new TypePathContext(this, this._ctx, this.state);
		this.enterRule(localctx, 368, RustParser.RULE_typePath);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2407;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===118) {
				{
				this.state = 2406;
				this.match(RustParser.PATHSEP);
				}
			}

			this.state = 2409;
			this.typePathSegment();
			this.state = 2414;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 336, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 2410;
					this.match(RustParser.PATHSEP);
					this.state = 2411;
					this.typePathSegment();
					}
					}
				}
				this.state = 2416;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 336, this._ctx);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public typePathSegment(): TypePathSegmentContext {
		let localctx: TypePathSegmentContext = new TypePathSegmentContext(this, this._ctx, this.state);
		this.enterRule(localctx, 370, RustParser.RULE_typePathSegment);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2417;
			this.pathIdentSegment();
			this.state = 2419;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 337, this._ctx) ) {
			case 1:
				{
				this.state = 2418;
				this.match(RustParser.PATHSEP);
				}
				break;
			}
			this.state = 2423;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 338, this._ctx) ) {
			case 1:
				{
				this.state = 2421;
				this.genericArgs();
				}
				break;
			case 2:
				{
				this.state = 2422;
				this.typePathFn();
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public typePathFn(): TypePathFnContext {
		let localctx: TypePathFnContext = new TypePathFnContext(this, this._ctx, this.state);
		this.enterRule(localctx, 372, RustParser.RULE_typePathFn);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2425;
			this.match(RustParser.LPAREN);
			this.state = 2427;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 318778656) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 132120641) !== 0) || ((((_la - 80)) & ~0x1F) === 0 && ((1 << (_la - 80)) & 1140852105) !== 0) || ((((_la - 118)) & ~0x1F) === 0 && ((1 << (_la - 118)) & 1313) !== 0)) {
				{
				this.state = 2426;
				this.typePathInputs();
				}
			}

			this.state = 2429;
			this.match(RustParser.RPAREN);
			this.state = 2432;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 340, this._ctx) ) {
			case 1:
				{
				this.state = 2430;
				this.match(RustParser.RARROW);
				this.state = 2431;
				this.type_();
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public typePathInputs(): TypePathInputsContext {
		let localctx: TypePathInputsContext = new TypePathInputsContext(this, this._ctx, this.state);
		this.enterRule(localctx, 374, RustParser.RULE_typePathInputs);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2434;
			this.type_();
			this.state = 2439;
			this._errHandler.sync(this);
			_alt = this._interp.adaptivePredict(this._input, 341, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 2435;
					this.match(RustParser.COMMA);
					this.state = 2436;
					this.type_();
					}
					}
				}
				this.state = 2441;
				this._errHandler.sync(this);
				_alt = this._interp.adaptivePredict(this._input, 341, this._ctx);
			}
			this.state = 2443;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la===115) {
				{
				this.state = 2442;
				this.match(RustParser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public visibility(): VisibilityContext {
		let localctx: VisibilityContext = new VisibilityContext(this, this._ctx, this.state);
		this.enterRule(localctx, 376, RustParser.RULE_visibility);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2445;
			this.match(RustParser.KW_PUB);
			this.state = 2455;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 344, this._ctx) ) {
			case 1:
				{
				this.state = 2446;
				this.match(RustParser.LPAREN);
				this.state = 2452;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 5:
					{
					this.state = 2447;
					this.match(RustParser.KW_CRATE);
					}
					break;
				case 24:
					{
					this.state = 2448;
					this.match(RustParser.KW_SELFVALUE);
					}
					break;
				case 28:
					{
					this.state = 2449;
					this.match(RustParser.KW_SUPER);
					}
					break;
				case 14:
					{
					this.state = 2450;
					this.match(RustParser.KW_IN);
					this.state = 2451;
					this.simplePath();
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				this.state = 2454;
				this.match(RustParser.RPAREN);
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public identifier(): IdentifierContext {
		let localctx: IdentifierContext = new IdentifierContext(this, this._ctx, this.state);
		this.enterRule(localctx, 378, RustParser.RULE_identifier);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2457;
			_la = this._input.LA(1);
			if(!(((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 25) !== 0))) {
			this._errHandler.recoverInline(this);
			}
			else {
				this._errHandler.reportMatch(this);
			    this.consume();
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public keyword(): KeywordContext {
		let localctx: KeywordContext = new KeywordContext(this, this._ctx, this.state);
		this.enterRule(localctx, 380, RustParser.RULE_keyword);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2459;
			_la = this._input.LA(1);
			if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967294) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 4194303) !== 0))) {
			this._errHandler.recoverInline(this);
			}
			else {
				this._errHandler.reportMatch(this);
			    this.consume();
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroIdentifierLikeToken(): MacroIdentifierLikeTokenContext {
		let localctx: MacroIdentifierLikeTokenContext = new MacroIdentifierLikeTokenContext(this, this._ctx, this.state);
		this.enterRule(localctx, 382, RustParser.RULE_macroIdentifierLikeToken);
		try {
			this.state = 2467;
			this._errHandler.sync(this);
			switch ( this._interp.adaptivePredict(this._input, 345, this._ctx) ) {
			case 1:
				this.enterOuterAlt(localctx, 1);
				{
				this.state = 2461;
				this.keyword();
				}
				break;
			case 2:
				this.enterOuterAlt(localctx, 2);
				{
				this.state = 2462;
				this.identifier();
				}
				break;
			case 3:
				this.enterOuterAlt(localctx, 3);
				{
				this.state = 2463;
				this.match(RustParser.KW_MACRORULES);
				}
				break;
			case 4:
				this.enterOuterAlt(localctx, 4);
				{
				this.state = 2464;
				this.match(RustParser.KW_UNDERLINELIFETIME);
				}
				break;
			case 5:
				this.enterOuterAlt(localctx, 5);
				{
				this.state = 2465;
				this.match(RustParser.KW_DOLLARCRATE);
				}
				break;
			case 6:
				this.enterOuterAlt(localctx, 6);
				{
				this.state = 2466;
				this.match(RustParser.LIFETIME_OR_LABEL);
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroLiteralToken(): MacroLiteralTokenContext {
		let localctx: MacroLiteralTokenContext = new MacroLiteralTokenContext(this, this._ctx, this.state);
		this.enterRule(localctx, 384, RustParser.RULE_macroLiteralToken);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2469;
			this.literalExpression();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public macroPunctuationToken(): MacroPunctuationTokenContext {
		let localctx: MacroPunctuationTokenContext = new MacroPunctuationTokenContext(this, this._ctx, this.state);
		this.enterRule(localctx, 386, RustParser.RULE_macroPunctuationToken);
		let _la: number;
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2471;
			_la = this._input.LA(1);
			if(!(((((_la - 82)) & ~0x1F) === 0 && ((1 << (_la - 82)) & 4294967293) !== 0) || ((((_la - 114)) & ~0x1F) === 0 && ((1 << (_la - 114)) & 255) !== 0))) {
			this._errHandler.recoverInline(this);
			}
			else {
				this._errHandler.reportMatch(this);
			    this.consume();
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public shl(): ShlContext {
		let localctx: ShlContext = new ShlContext(this, this._ctx, this.state);
		this.enterRule(localctx, 388, RustParser.RULE_shl);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2473;
			this.match(RustParser.LT);
			this.state = 2474;
			if (!(this.NextLT())) {
				throw this.createFailedPredicateException("this.NextLT()");
			}
			this.state = 2475;
			this.match(RustParser.LT);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}
	// @RuleVersion(0)
	public shr(): ShrContext {
		let localctx: ShrContext = new ShrContext(this, this._ctx, this.state);
		this.enterRule(localctx, 390, RustParser.RULE_shr);
		try {
			this.enterOuterAlt(localctx, 1);
			{
			this.state = 2477;
			this.match(RustParser.GT);
			this.state = 2478;
			if (!(this.NextGT())) {
				throw this.createFailedPredicateException("this.NextGT()");
			}
			this.state = 2479;
			this.match(RustParser.GT);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return localctx;
	}

	public sempred(localctx: RuleContext, ruleIndex: number, predIndex: number): boolean {
		switch (ruleIndex) {
		case 77:
			return this.expression_sempred(localctx as ExpressionContext, predIndex);
		case 194:
			return this.shl_sempred(localctx as ShlContext, predIndex);
		case 195:
			return this.shr_sempred(localctx as ShrContext, predIndex);
		}
		return true;
	}
	private expression_sempred(localctx: ExpressionContext, predIndex: number): boolean {
		switch (predIndex) {
		case 0:
			return this.precpred(this._ctx, 26);
		case 1:
			return this.precpred(this._ctx, 25);
		case 2:
			return this.precpred(this._ctx, 24);
		case 3:
			return this.precpred(this._ctx, 23);
		case 4:
			return this.precpred(this._ctx, 22);
		case 5:
			return this.precpred(this._ctx, 21);
		case 6:
			return this.precpred(this._ctx, 20);
		case 7:
			return this.precpred(this._ctx, 19);
		case 8:
			return this.precpred(this._ctx, 18);
		case 9:
			return this.precpred(this._ctx, 14);
		case 10:
			return this.precpred(this._ctx, 13);
		case 11:
			return this.precpred(this._ctx, 12);
		case 12:
			return this.precpred(this._ctx, 37);
		case 13:
			return this.precpred(this._ctx, 36);
		case 14:
			return this.precpred(this._ctx, 35);
		case 15:
			return this.precpred(this._ctx, 34);
		case 16:
			return this.precpred(this._ctx, 33);
		case 17:
			return this.precpred(this._ctx, 32);
		case 18:
			return this.precpred(this._ctx, 31);
		case 19:
			return this.precpred(this._ctx, 27);
		case 20:
			return this.precpred(this._ctx, 17);
		}
		return true;
	}
	private shl_sempred(localctx: ShlContext, predIndex: number): boolean {
		switch (predIndex) {
		case 21:
			return this.NextLT();
		}
		return true;
	}
	private shr_sempred(localctx: ShrContext, predIndex: number): boolean {
		switch (predIndex) {
		case 22:
			return this.NextGT();
		}
		return true;
	}

	public static readonly _serializedATN: number[] = [4,1,129,2482,2,0,7,0,
	2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,7,6,2,7,7,7,2,8,7,8,2,9,7,9,
	2,10,7,10,2,11,7,11,2,12,7,12,2,13,7,13,2,14,7,14,2,15,7,15,2,16,7,16,2,
	17,7,17,2,18,7,18,2,19,7,19,2,20,7,20,2,21,7,21,2,22,7,22,2,23,7,23,2,24,
	7,24,2,25,7,25,2,26,7,26,2,27,7,27,2,28,7,28,2,29,7,29,2,30,7,30,2,31,7,
	31,2,32,7,32,2,33,7,33,2,34,7,34,2,35,7,35,2,36,7,36,2,37,7,37,2,38,7,38,
	2,39,7,39,2,40,7,40,2,41,7,41,2,42,7,42,2,43,7,43,2,44,7,44,2,45,7,45,2,
	46,7,46,2,47,7,47,2,48,7,48,2,49,7,49,2,50,7,50,2,51,7,51,2,52,7,52,2,53,
	7,53,2,54,7,54,2,55,7,55,2,56,7,56,2,57,7,57,2,58,7,58,2,59,7,59,2,60,7,
	60,2,61,7,61,2,62,7,62,2,63,7,63,2,64,7,64,2,65,7,65,2,66,7,66,2,67,7,67,
	2,68,7,68,2,69,7,69,2,70,7,70,2,71,7,71,2,72,7,72,2,73,7,73,2,74,7,74,2,
	75,7,75,2,76,7,76,2,77,7,77,2,78,7,78,2,79,7,79,2,80,7,80,2,81,7,81,2,82,
	7,82,2,83,7,83,2,84,7,84,2,85,7,85,2,86,7,86,2,87,7,87,2,88,7,88,2,89,7,
	89,2,90,7,90,2,91,7,91,2,92,7,92,2,93,7,93,2,94,7,94,2,95,7,95,2,96,7,96,
	2,97,7,97,2,98,7,98,2,99,7,99,2,100,7,100,2,101,7,101,2,102,7,102,2,103,
	7,103,2,104,7,104,2,105,7,105,2,106,7,106,2,107,7,107,2,108,7,108,2,109,
	7,109,2,110,7,110,2,111,7,111,2,112,7,112,2,113,7,113,2,114,7,114,2,115,
	7,115,2,116,7,116,2,117,7,117,2,118,7,118,2,119,7,119,2,120,7,120,2,121,
	7,121,2,122,7,122,2,123,7,123,2,124,7,124,2,125,7,125,2,126,7,126,2,127,
	7,127,2,128,7,128,2,129,7,129,2,130,7,130,2,131,7,131,2,132,7,132,2,133,
	7,133,2,134,7,134,2,135,7,135,2,136,7,136,2,137,7,137,2,138,7,138,2,139,
	7,139,2,140,7,140,2,141,7,141,2,142,7,142,2,143,7,143,2,144,7,144,2,145,
	7,145,2,146,7,146,2,147,7,147,2,148,7,148,2,149,7,149,2,150,7,150,2,151,
	7,151,2,152,7,152,2,153,7,153,2,154,7,154,2,155,7,155,2,156,7,156,2,157,
	7,157,2,158,7,158,2,159,7,159,2,160,7,160,2,161,7,161,2,162,7,162,2,163,
	7,163,2,164,7,164,2,165,7,165,2,166,7,166,2,167,7,167,2,168,7,168,2,169,
	7,169,2,170,7,170,2,171,7,171,2,172,7,172,2,173,7,173,2,174,7,174,2,175,
	7,175,2,176,7,176,2,177,7,177,2,178,7,178,2,179,7,179,2,180,7,180,2,181,
	7,181,2,182,7,182,2,183,7,183,2,184,7,184,2,185,7,185,2,186,7,186,2,187,
	7,187,2,188,7,188,2,189,7,189,2,190,7,190,2,191,7,191,2,192,7,192,2,193,
	7,193,2,194,7,194,2,195,7,195,1,0,5,0,394,8,0,10,0,12,0,397,9,0,1,0,5,0,
	400,8,0,10,0,12,0,403,9,0,1,0,1,0,1,1,1,1,1,1,1,1,1,2,1,2,5,2,413,8,2,10,
	2,12,2,416,9,2,1,2,1,2,1,2,5,2,421,8,2,10,2,12,2,424,9,2,1,2,1,2,1,2,5,
	2,429,8,2,10,2,12,2,432,9,2,1,2,3,2,435,8,2,1,3,4,3,438,8,3,11,3,12,3,439,
	1,3,3,3,443,8,3,1,4,1,4,1,4,1,4,1,4,3,4,450,8,4,1,5,1,5,1,5,1,5,5,5,456,
	8,5,10,5,12,5,459,9,5,1,5,1,5,1,5,1,5,1,5,1,5,1,5,5,5,468,8,5,10,5,12,5,
	471,9,5,1,5,1,5,1,5,1,5,1,5,1,5,1,5,5,5,480,8,5,10,5,12,5,483,9,5,1,5,1,
	5,3,5,487,8,5,1,6,1,6,1,6,1,6,1,6,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,
	7,1,7,1,7,1,7,1,7,3,7,508,8,7,1,8,1,8,1,8,5,8,513,8,8,10,8,12,8,516,9,8,
	1,8,3,8,519,8,8,1,9,1,9,1,9,1,9,1,10,1,10,5,10,527,8,10,10,10,12,10,530,
	9,10,1,10,1,10,1,10,5,10,535,8,10,10,10,12,10,538,9,10,1,10,1,10,1,10,5,
	10,543,8,10,10,10,12,10,546,9,10,1,10,3,10,549,8,10,1,11,4,11,552,8,11,
	11,11,12,11,553,1,11,1,11,1,11,1,11,3,11,560,8,11,1,11,1,11,1,11,1,11,1,
	11,4,11,567,8,11,11,11,12,11,568,1,11,1,11,3,11,573,8,11,1,11,1,11,3,11,
	577,8,11,1,12,1,12,1,12,1,12,3,12,583,8,12,1,13,1,13,1,14,1,14,1,14,1,14,
	3,14,591,8,14,1,15,1,15,1,16,1,16,1,17,5,17,598,8,17,10,17,12,17,601,9,
	17,1,17,1,17,3,17,605,8,17,1,18,3,18,608,8,18,1,18,1,18,1,18,1,18,1,18,
	1,18,1,18,1,18,1,18,1,18,1,18,1,18,1,18,3,18,623,8,18,1,19,1,19,3,19,627,
	8,19,1,20,3,20,630,8,20,1,20,1,20,1,20,1,20,1,20,5,20,637,8,20,10,20,12,
	20,640,9,20,1,20,5,20,643,8,20,10,20,12,20,646,9,20,1,20,3,20,649,8,20,
	1,21,1,21,1,21,1,21,3,21,655,8,21,1,21,1,21,1,22,1,22,3,22,661,8,22,1,23,
	1,23,1,23,3,23,666,8,23,1,24,1,24,1,24,1,24,1,25,3,25,673,8,25,1,25,3,25,
	676,8,25,1,25,1,25,1,25,1,25,1,25,5,25,683,8,25,10,25,12,25,686,9,25,1,
	25,3,25,689,8,25,3,25,691,8,25,1,25,3,25,694,8,25,1,25,1,25,1,25,1,25,3,
	25,700,8,25,3,25,702,8,25,3,25,704,8,25,1,26,1,26,1,26,1,26,3,26,710,8,
	26,1,26,1,26,3,26,714,8,26,1,26,1,26,3,26,718,8,26,1,26,3,26,721,8,26,1,
	26,1,26,3,26,725,8,26,1,27,3,27,728,8,27,1,27,3,27,731,8,27,1,27,3,27,734,
	8,27,1,27,1,27,3,27,738,8,27,3,27,740,8,27,1,28,1,28,1,29,1,29,3,29,746,
	8,29,1,29,1,29,1,29,3,29,751,8,29,1,29,1,29,1,29,5,29,756,8,29,10,29,12,
	29,759,9,29,1,29,3,29,762,8,29,3,29,764,8,29,1,30,5,30,767,8,30,10,30,12,
	30,770,9,30,1,30,1,30,3,30,774,8,30,1,31,1,31,3,31,778,8,31,3,31,780,8,
	31,1,31,3,31,783,8,31,1,31,1,31,1,32,3,32,788,8,32,1,32,1,32,1,32,1,32,
	1,33,5,33,795,8,33,10,33,12,33,798,9,33,1,33,1,33,1,33,3,33,803,8,33,1,
	34,1,34,1,34,1,34,3,34,809,8,34,1,35,1,35,1,35,1,36,1,36,1,36,3,36,817,
	8,36,1,36,3,36,820,8,36,1,36,1,36,3,36,824,8,36,1,36,1,36,1,37,1,37,3,37,
	830,8,37,1,38,1,38,1,38,3,38,835,8,38,1,38,3,38,838,8,38,1,38,1,38,3,38,
	842,8,38,1,38,1,38,3,38,846,8,38,1,39,1,39,1,39,3,39,851,8,39,1,39,1,39,
	3,39,855,8,39,1,39,1,39,3,39,859,8,39,1,39,1,39,1,40,1,40,1,40,5,40,866,
	8,40,10,40,12,40,869,9,40,1,40,3,40,872,8,40,1,41,5,41,875,8,41,10,41,12,
	41,878,9,41,1,41,3,41,881,8,41,1,41,1,41,1,41,1,41,1,42,1,42,1,42,5,42,
	890,8,42,10,42,12,42,893,9,42,1,42,3,42,896,8,42,1,43,5,43,899,8,43,10,
	43,12,43,902,9,43,1,43,3,43,905,8,43,1,43,1,43,1,44,1,44,1,44,3,44,912,
	8,44,1,44,3,44,915,8,44,1,44,1,44,3,44,919,8,44,1,44,1,44,1,45,1,45,1,45,
	5,45,926,8,45,10,45,12,45,929,9,45,1,45,3,45,932,8,45,1,46,5,46,935,8,46,
	10,46,12,46,938,9,46,1,46,3,46,941,8,46,1,46,1,46,1,46,1,46,3,46,947,8,
	46,1,47,1,47,3,47,951,8,47,1,47,1,47,1,48,1,48,3,48,957,8,48,1,48,1,48,
	1,49,1,49,1,49,1,50,1,50,1,50,3,50,967,8,50,1,50,3,50,970,8,50,1,50,1,50,
	1,50,1,50,1,51,1,51,1,51,3,51,979,8,51,1,51,1,51,1,51,1,51,3,51,985,8,51,
	1,51,1,51,1,52,1,52,3,52,991,8,52,1,52,1,52,1,52,1,52,1,52,3,52,998,8,52,
	1,52,1,52,1,53,3,53,1003,8,53,1,53,1,53,1,53,3,53,1008,8,53,1,53,1,53,3,
	53,1012,8,53,3,53,1014,8,53,1,53,3,53,1017,8,53,1,53,1,53,5,53,1021,8,53,
	10,53,12,53,1024,9,53,1,53,5,53,1027,8,53,10,53,12,53,1030,9,53,1,53,1,
	53,1,54,1,54,3,54,1036,8,54,1,55,1,55,3,55,1040,8,55,1,55,1,55,3,55,1044,
	8,55,1,55,1,55,5,55,1048,8,55,10,55,12,55,1051,9,55,1,55,5,55,1054,8,55,
	10,55,12,55,1057,9,55,1,55,1,55,1,56,3,56,1062,8,56,1,56,1,56,3,56,1066,
	8,56,1,56,3,56,1069,8,56,1,56,1,56,1,56,1,56,3,56,1075,8,56,1,56,1,56,5,
	56,1079,8,56,10,56,12,56,1082,9,56,1,56,5,56,1085,8,56,10,56,12,56,1088,
	9,56,1,56,1,56,1,57,3,57,1093,8,57,1,57,1,57,3,57,1097,8,57,1,57,1,57,5,
	57,1101,8,57,10,57,12,57,1104,9,57,1,57,5,57,1107,8,57,10,57,12,57,1110,
	9,57,1,57,1,57,1,58,5,58,1115,8,58,10,58,12,58,1118,9,58,1,58,1,58,3,58,
	1122,8,58,1,58,1,58,3,58,1126,8,58,3,58,1128,8,58,1,59,1,59,1,59,1,59,5,
	59,1134,8,59,10,59,12,59,1137,9,59,1,59,1,59,3,59,1141,8,59,3,59,1143,8,
	59,1,59,1,59,1,60,5,60,1148,8,60,10,60,12,60,1151,9,60,1,60,1,60,1,60,3,
	60,1156,8,60,1,61,3,61,1159,8,61,1,61,1,61,1,61,3,61,1164,8,61,1,62,3,62,
	1167,8,62,1,62,1,62,1,62,3,62,1172,8,62,3,62,1174,8,62,1,62,1,62,3,62,1178,
	8,62,1,63,1,63,1,63,1,63,1,63,1,64,1,64,1,64,1,64,5,64,1189,8,64,10,64,
	12,64,1192,9,64,1,64,3,64,1195,8,64,1,65,1,65,3,65,1199,8,65,1,66,1,66,
	1,66,1,66,1,67,3,67,1206,8,67,1,67,1,67,1,67,3,67,1211,8,67,1,68,1,68,1,
	68,1,69,5,69,1217,8,69,10,69,12,69,1220,9,69,1,69,1,69,3,69,1224,8,69,1,
	69,1,69,1,69,3,69,1229,8,69,3,69,1231,8,69,1,70,1,70,1,70,1,70,1,70,1,70,
	1,71,1,71,1,71,1,71,1,71,1,72,1,72,3,72,1246,8,72,1,73,1,73,1,73,3,73,1251,
	8,73,1,74,1,74,1,74,1,74,1,74,3,74,1258,8,74,1,75,5,75,1261,8,75,10,75,
	12,75,1264,9,75,1,75,1,75,1,75,1,75,3,75,1270,8,75,1,75,1,75,1,75,1,75,
	3,75,1276,8,75,3,75,1278,8,75,1,75,1,75,1,76,1,76,1,76,1,76,1,76,3,76,1287,
	8,76,3,76,1289,8,76,1,77,1,77,4,77,1293,8,77,11,77,12,77,1294,1,77,1,77,
	1,77,1,77,1,77,1,77,3,77,1303,8,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,3,
	77,1312,8,77,1,77,1,77,1,77,1,77,3,77,1318,8,77,1,77,3,77,1321,8,77,1,77,
	1,77,3,77,1325,8,77,1,77,3,77,1328,8,77,1,77,1,77,3,77,1332,8,77,1,77,1,
	77,5,77,1336,8,77,10,77,12,77,1339,9,77,1,77,1,77,1,77,1,77,1,77,5,77,1346,
	8,77,10,77,12,77,1349,9,77,1,77,3,77,1352,8,77,1,77,1,77,1,77,5,77,1357,
	8,77,10,77,12,77,1360,9,77,1,77,3,77,1363,8,77,1,77,1,77,1,77,1,77,1,77,
	1,77,3,77,1371,8,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,3,77,1382,
	8,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,
	77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,
	1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,3,77,1420,8,77,1,77,1,77,1,77,1,
	77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,3,77,1436,8,77,1,77,
	1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,3,77,1452,
	8,77,5,77,1454,8,77,10,77,12,77,1457,9,77,1,78,1,78,1,79,1,79,1,80,4,80,
	1464,8,80,11,80,12,80,1465,1,80,1,80,1,80,1,80,1,80,1,80,1,80,1,80,1,80,
	1,80,1,80,1,80,3,80,1480,8,80,1,81,1,81,1,82,1,82,3,82,1486,8,82,1,83,1,
	83,5,83,1490,8,83,10,83,12,83,1493,9,83,1,83,3,83,1496,8,83,1,83,1,83,1,
	84,4,84,1501,8,84,11,84,12,84,1502,1,84,3,84,1506,8,84,1,84,3,84,1509,8,
	84,1,85,1,85,3,85,1513,8,85,1,85,1,85,1,86,1,86,1,86,1,87,1,87,1,87,5,87,
	1523,8,87,10,87,12,87,1526,9,87,1,87,3,87,1529,8,87,1,87,1,87,1,87,1,87,
	3,87,1535,8,87,1,88,1,88,1,88,4,88,1540,8,88,11,88,12,88,1541,1,88,3,88,
	1545,8,88,1,89,1,89,1,90,1,90,1,90,3,90,1552,8,90,1,91,1,91,1,91,5,91,1557,
	8,91,10,91,12,91,1560,9,91,1,91,1,91,3,91,1564,8,91,1,91,1,91,1,92,1,92,
	1,92,5,92,1571,8,92,10,92,12,92,1574,9,92,1,92,1,92,1,92,3,92,1579,8,92,
	3,92,1581,8,92,1,93,5,93,1584,8,93,10,93,12,93,1587,9,93,1,93,1,93,1,93,
	3,93,1592,8,93,1,93,1,93,1,93,3,93,1597,8,93,1,94,1,94,1,94,1,95,1,95,1,
	95,5,95,1605,8,95,10,95,12,95,1608,9,95,1,95,1,95,1,95,5,95,1613,8,95,10,
	95,12,95,1616,9,95,1,95,3,95,1619,8,95,3,95,1621,8,95,1,95,1,95,1,96,1,
	96,1,97,1,97,1,97,3,97,1630,8,97,1,98,1,98,1,98,3,98,1635,8,98,1,98,1,98,
	1,99,1,99,1,99,5,99,1642,8,99,10,99,12,99,1645,9,99,1,99,3,99,1648,8,99,
	1,100,1,100,1,100,3,100,1653,8,100,1,100,1,100,1,100,3,100,1658,8,100,1,
	101,1,101,1,101,1,101,1,101,5,101,1665,8,101,10,101,12,101,1668,9,101,1,
	101,3,101,1671,8,101,3,101,1673,8,101,1,101,1,101,1,102,1,102,1,103,1,103,
	1,103,5,103,1682,8,103,10,103,12,103,1685,9,103,1,103,3,103,1688,8,103,
	1,104,3,104,1691,8,104,1,104,1,104,1,104,3,104,1696,8,104,1,104,3,104,1699,
	8,104,1,104,1,104,1,104,1,104,1,104,3,104,1706,8,104,1,105,1,105,1,105,
	5,105,1711,8,105,10,105,12,105,1714,9,105,1,105,3,105,1717,8,105,1,106,
	5,106,1720,8,106,10,106,12,106,1723,9,106,1,106,1,106,1,106,3,106,1728,
	8,106,1,107,3,107,1731,8,107,1,107,1,107,1,107,1,107,3,107,1737,8,107,1,
	108,1,108,1,108,1,109,1,109,1,109,1,109,1,110,1,110,1,110,1,110,1,110,1,
	110,1,110,1,111,1,111,1,111,1,111,1,111,1,111,1,112,1,112,1,112,1,113,1,
	113,1,113,1,113,1,113,1,113,1,113,3,113,1769,8,113,3,113,1771,8,113,1,114,
	1,114,1,114,1,114,1,114,1,114,1,114,1,114,1,114,1,114,3,114,1783,8,114,
	3,114,1785,8,114,1,115,1,115,1,115,1,115,5,115,1791,8,115,10,115,12,115,
	1794,9,115,1,115,3,115,1797,8,115,1,115,1,115,1,116,1,116,1,116,1,116,5,
	116,1805,8,116,10,116,12,116,1808,9,116,1,116,1,116,1,116,1,116,3,116,1814,
	8,116,1,117,1,117,1,117,1,117,1,117,3,117,1821,8,117,3,117,1823,8,117,1,
	118,5,118,1826,8,118,10,118,12,118,1829,9,118,1,118,1,118,3,118,1833,8,
	118,1,119,1,119,1,119,1,120,3,120,1839,8,120,1,120,1,120,1,120,5,120,1844,
	8,120,10,120,12,120,1847,9,120,1,121,1,121,3,121,1851,8,121,1,122,1,122,
	1,122,1,122,1,122,1,122,1,122,1,122,1,122,1,122,1,122,1,122,3,122,1865,
	8,122,1,123,1,123,1,123,1,123,1,123,1,123,1,123,1,123,1,123,3,123,1876,
	8,123,1,123,1,123,3,123,1880,8,123,1,123,3,123,1883,8,123,1,124,3,124,1886,
	8,124,1,124,3,124,1889,8,124,1,124,1,124,1,124,3,124,1894,8,124,1,125,1,
	125,1,126,1,126,1,127,1,127,1,127,1,127,1,127,1,127,1,127,1,127,1,127,1,
	127,1,127,3,127,1911,8,127,1,128,1,128,1,128,3,128,1916,8,128,1,128,1,128,
	3,128,1920,8,128,1,128,1,128,3,128,1924,8,128,1,129,1,129,3,129,1928,8,
	129,1,129,1,129,1,130,1,130,1,130,3,130,1935,8,130,1,130,1,130,1,131,1,
	131,1,131,3,131,1942,8,131,3,131,1944,8,131,1,131,3,131,1947,8,131,1,132,
	1,132,1,132,5,132,1952,8,132,10,132,12,132,1955,9,132,1,133,5,133,1958,
	8,133,10,133,12,133,1961,9,133,1,133,1,133,1,133,1,133,1,133,1,133,1,133,
	1,133,1,133,3,133,1972,8,133,1,133,3,133,1975,8,133,1,133,3,133,1978,8,
	133,1,134,5,134,1981,8,134,10,134,12,134,1984,9,134,1,134,1,134,1,135,1,
	135,1,135,3,135,1991,8,135,1,135,1,135,1,136,1,136,1,136,5,136,1998,8,136,
	10,136,12,136,2001,9,136,1,136,3,136,2004,8,136,1,137,1,137,3,137,2008,
	8,137,1,137,1,137,1,138,1,138,1,138,1,138,1,138,1,138,1,138,4,138,2019,
	8,138,11,138,12,138,2020,1,138,3,138,2024,8,138,3,138,2026,8,138,1,139,
	1,139,1,139,1,139,1,140,1,140,3,140,2034,8,140,1,140,1,140,1,141,1,141,
	1,141,5,141,2041,8,141,10,141,12,141,2044,9,141,1,141,3,141,2047,8,141,
	1,142,1,142,3,142,2051,8,142,1,143,1,143,1,143,3,143,2056,8,143,1,144,1,
	144,1,144,1,144,1,144,1,144,1,144,1,144,1,144,1,144,1,144,1,144,1,144,1,
	144,3,144,2072,8,144,1,145,1,145,1,145,1,145,1,146,1,146,1,147,1,147,1,
	147,1,147,4,147,2084,8,147,11,147,12,147,2085,1,147,3,147,2089,8,147,3,
	147,2091,8,147,1,147,1,147,1,148,1,148,1,148,1,148,1,148,1,148,1,149,1,
	149,1,149,1,149,1,150,1,150,3,150,2107,8,150,1,150,3,150,2110,8,150,1,150,
	1,150,1,151,1,151,1,151,1,151,1,152,3,152,2119,8,152,1,152,1,152,1,152,
	1,152,3,152,2125,8,152,1,152,1,152,3,152,2129,8,152,1,153,3,153,2132,8,
	153,1,153,1,153,3,153,2136,8,153,3,153,2138,8,153,1,154,1,154,1,154,1,155,
	1,155,3,155,2145,8,155,1,156,1,156,1,156,5,156,2150,8,156,10,156,12,156,
	2153,9,156,1,156,3,156,2156,8,156,1,157,5,157,2159,8,157,10,157,12,157,
	2162,9,157,1,157,1,157,3,157,2166,8,157,1,157,3,157,2169,8,157,1,157,1,
	157,1,158,1,158,1,158,5,158,2176,8,158,10,158,12,158,2179,9,158,1,158,1,
	158,1,158,5,158,2184,8,158,10,158,12,158,2187,9,158,1,158,1,158,1,159,3,
	159,2192,8,159,1,159,1,159,1,160,3,160,2197,8,160,1,160,1,160,1,161,1,161,
	1,161,1,162,1,162,1,162,1,163,1,163,1,164,1,164,1,164,5,164,2212,8,164,
	10,164,12,164,2215,9,164,1,164,3,164,2218,8,164,1,165,1,165,3,165,2222,
	8,165,1,166,3,166,2225,8,166,1,166,3,166,2228,8,166,1,166,1,166,1,166,3,
	166,2233,8,166,1,166,3,166,2236,8,166,1,166,1,166,1,166,3,166,2241,8,166,
	1,167,1,167,1,167,5,167,2246,8,167,10,167,12,167,2249,9,167,1,167,3,167,
	2252,8,167,1,168,1,168,1,169,3,169,2257,8,169,1,169,1,169,1,169,5,169,2262,
	8,169,10,169,12,169,2265,9,169,1,170,1,170,1,170,1,170,1,170,3,170,2272,
	8,170,1,171,3,171,2275,8,171,1,171,1,171,1,171,5,171,2280,8,171,10,171,
	12,171,2283,9,171,1,172,1,172,1,172,3,172,2288,8,172,1,173,1,173,1,173,
	1,173,1,173,1,173,3,173,2296,8,173,1,174,1,174,1,174,1,174,1,174,1,174,
	3,174,2304,8,174,1,174,1,174,3,174,2308,8,174,1,174,3,174,2311,8,174,1,
	174,1,174,1,174,1,174,1,174,1,174,3,174,2319,8,174,1,174,3,174,2322,8,174,
	1,174,1,174,1,174,1,174,1,174,1,174,5,174,2330,8,174,10,174,12,174,2333,
	9,174,1,174,1,174,3,174,2337,8,174,1,174,1,174,3,174,2341,8,174,1,175,1,
	175,1,175,1,175,3,175,2347,8,175,1,176,1,176,3,176,2351,8,176,1,176,1,176,
	3,176,2355,8,176,1,177,1,177,1,177,5,177,2360,8,177,10,177,12,177,2363,
	9,177,1,178,1,178,1,178,5,178,2368,8,178,10,178,12,178,2371,9,178,1,179,
	1,179,1,179,5,179,2376,8,179,10,179,12,179,2379,9,179,1,180,1,180,1,180,
	1,180,1,181,1,181,1,181,4,181,2388,8,181,11,181,12,181,2389,1,182,1,182,
	1,182,1,182,3,182,2396,8,182,1,182,1,182,1,183,1,183,1,183,4,183,2403,8,
	183,11,183,12,183,2404,1,184,3,184,2408,8,184,1,184,1,184,1,184,5,184,2413,
	8,184,10,184,12,184,2416,9,184,1,185,1,185,3,185,2420,8,185,1,185,1,185,
	3,185,2424,8,185,1,186,1,186,3,186,2428,8,186,1,186,1,186,1,186,3,186,2433,
	8,186,1,187,1,187,1,187,5,187,2438,8,187,10,187,12,187,2441,9,187,1,187,
	3,187,2444,8,187,1,188,1,188,1,188,1,188,1,188,1,188,1,188,3,188,2453,8,
	188,1,188,3,188,2456,8,188,1,189,1,189,1,190,1,190,1,191,1,191,1,191,1,
	191,1,191,1,191,3,191,2468,8,191,1,192,1,192,1,193,1,193,1,194,1,194,1,
	194,1,194,1,195,1,195,1,195,1,195,1,195,0,1,154,196,0,2,4,6,8,10,12,14,
	16,18,20,22,24,26,28,30,32,34,36,38,40,42,44,46,48,50,52,54,56,58,60,62,
	64,66,68,70,72,74,76,78,80,82,84,86,88,90,92,94,96,98,100,102,104,106,108,
	110,112,114,116,118,120,122,124,126,128,130,132,134,136,138,140,142,144,
	146,148,150,152,154,156,158,160,162,164,166,168,170,172,174,176,178,180,
	182,184,186,188,190,192,194,196,198,200,202,204,206,208,210,212,214,216,
	218,220,222,224,226,228,230,232,234,236,238,240,242,244,246,248,250,252,
	254,256,258,260,262,264,266,268,270,272,274,276,278,280,282,284,286,288,
	290,292,294,296,298,300,302,304,306,308,310,312,314,316,318,320,322,324,
	326,328,330,332,334,336,338,340,342,344,346,348,350,352,354,356,358,360,
	362,364,366,368,370,372,374,376,378,380,382,384,386,388,390,0,14,3,0,81,
	81,83,83,123,123,1,0,69,70,2,0,88,88,90,90,2,0,82,82,87,87,1,0,83,85,1,
	0,81,82,1,0,103,108,1,0,92,101,4,0,9,9,30,30,68,74,79,79,2,0,3,3,20,20,
	3,0,53,53,55,55,80,80,2,0,54,54,57,58,1,0,1,53,2,0,82,82,84,121,2769,0,
	395,1,0,0,0,2,406,1,0,0,0,4,434,1,0,0,0,6,442,1,0,0,0,8,449,1,0,0,0,10,
	486,1,0,0,0,12,488,1,0,0,0,14,507,1,0,0,0,16,509,1,0,0,0,18,520,1,0,0,0,
	20,548,1,0,0,0,22,576,1,0,0,0,24,582,1,0,0,0,26,584,1,0,0,0,28,590,1,0,
	0,0,30,592,1,0,0,0,32,594,1,0,0,0,34,599,1,0,0,0,36,607,1,0,0,0,38,626,
	1,0,0,0,40,629,1,0,0,0,42,650,1,0,0,0,44,660,1,0,0,0,46,662,1,0,0,0,48,
	667,1,0,0,0,50,703,1,0,0,0,52,705,1,0,0,0,54,727,1,0,0,0,56,741,1,0,0,0,
	58,763,1,0,0,0,60,768,1,0,0,0,62,779,1,0,0,0,64,787,1,0,0,0,66,796,1,0,
	0,0,68,804,1,0,0,0,70,810,1,0,0,0,72,813,1,0,0,0,74,829,1,0,0,0,76,831,
	1,0,0,0,78,847,1,0,0,0,80,862,1,0,0,0,82,876,1,0,0,0,84,886,1,0,0,0,86,
	900,1,0,0,0,88,908,1,0,0,0,90,922,1,0,0,0,92,936,1,0,0,0,94,948,1,0,0,0,
	96,954,1,0,0,0,98,960,1,0,0,0,100,963,1,0,0,0,102,975,1,0,0,0,104,988,1,
	0,0,0,106,1002,1,0,0,0,108,1035,1,0,0,0,110,1037,1,0,0,0,112,1061,1,0,0,
	0,114,1092,1,0,0,0,116,1116,1,0,0,0,118,1129,1,0,0,0,120,1149,1,0,0,0,122,
	1158,1,0,0,0,124,1166,1,0,0,0,126,1179,1,0,0,0,128,1184,1,0,0,0,130,1198,
	1,0,0,0,132,1200,1,0,0,0,134,1205,1,0,0,0,136,1212,1,0,0,0,138,1218,1,0,
	0,0,140,1232,1,0,0,0,142,1238,1,0,0,0,144,1243,1,0,0,0,146,1250,1,0,0,0,
	148,1257,1,0,0,0,150,1262,1,0,0,0,152,1288,1,0,0,0,154,1370,1,0,0,0,156,
	1458,1,0,0,0,158,1460,1,0,0,0,160,1479,1,0,0,0,162,1481,1,0,0,0,164,1485,
	1,0,0,0,166,1487,1,0,0,0,168,1508,1,0,0,0,170,1510,1,0,0,0,172,1516,1,0,
	0,0,174,1534,1,0,0,0,176,1539,1,0,0,0,178,1546,1,0,0,0,180,1551,1,0,0,0,
	182,1553,1,0,0,0,184,1567,1,0,0,0,186,1585,1,0,0,0,188,1598,1,0,0,0,190,
	1601,1,0,0,0,192,1624,1,0,0,0,194,1629,1,0,0,0,196,1631,1,0,0,0,198,1638,
	1,0,0,0,200,1657,1,0,0,0,202,1659,1,0,0,0,204,1676,1,0,0,0,206,1678,1,0,
	0,0,208,1690,1,0,0,0,210,1707,1,0,0,0,212,1721,1,0,0,0,214,1730,1,0,0,0,
	216,1738,1,0,0,0,218,1741,1,0,0,0,220,1745,1,0,0,0,222,1752,1,0,0,0,224,
	1758,1,0,0,0,226,1761,1,0,0,0,228,1772,1,0,0,0,230,1786,1,0,0,0,232,1806,
	1,0,0,0,234,1822,1,0,0,0,236,1827,1,0,0,0,238,1834,1,0,0,0,240,1838,1,0,
	0,0,242,1850,1,0,0,0,244,1864,1,0,0,0,246,1882,1,0,0,0,248,1885,1,0,0,0,
	250,1895,1,0,0,0,252,1897,1,0,0,0,254,1910,1,0,0,0,256,1923,1,0,0,0,258,
	1925,1,0,0,0,260,1931,1,0,0,0,262,1946,1,0,0,0,264,1948,1,0,0,0,266,1959,
	1,0,0,0,268,1982,1,0,0,0,270,1987,1,0,0,0,272,1994,1,0,0,0,274,2005,1,0,
	0,0,276,2025,1,0,0,0,278,2027,1,0,0,0,280,2031,1,0,0,0,282,2037,1,0,0,0,
	284,2050,1,0,0,0,286,2055,1,0,0,0,288,2071,1,0,0,0,290,2073,1,0,0,0,292,
	2077,1,0,0,0,294,2079,1,0,0,0,296,2094,1,0,0,0,298,2100,1,0,0,0,300,2104,
	1,0,0,0,302,2113,1,0,0,0,304,2118,1,0,0,0,306,2131,1,0,0,0,308,2139,1,0,
	0,0,310,2144,1,0,0,0,312,2146,1,0,0,0,314,2160,1,0,0,0,316,2177,1,0,0,0,
	318,2191,1,0,0,0,320,2196,1,0,0,0,322,2200,1,0,0,0,324,2203,1,0,0,0,326,
	2206,1,0,0,0,328,2208,1,0,0,0,330,2221,1,0,0,0,332,2240,1,0,0,0,334,2247,
	1,0,0,0,336,2253,1,0,0,0,338,2256,1,0,0,0,340,2271,1,0,0,0,342,2274,1,0,
	0,0,344,2284,1,0,0,0,346,2295,1,0,0,0,348,2340,1,0,0,0,350,2346,1,0,0,0,
	352,2354,1,0,0,0,354,2356,1,0,0,0,356,2364,1,0,0,0,358,2372,1,0,0,0,360,
	2380,1,0,0,0,362,2384,1,0,0,0,364,2391,1,0,0,0,366,2399,1,0,0,0,368,2407,
	1,0,0,0,370,2417,1,0,0,0,372,2425,1,0,0,0,374,2434,1,0,0,0,376,2445,1,0,
	0,0,378,2457,1,0,0,0,380,2459,1,0,0,0,382,2467,1,0,0,0,384,2469,1,0,0,0,
	386,2471,1,0,0,0,388,2473,1,0,0,0,390,2477,1,0,0,0,392,394,3,140,70,0,393,
	392,1,0,0,0,394,397,1,0,0,0,395,393,1,0,0,0,395,396,1,0,0,0,396,401,1,0,
	0,0,397,395,1,0,0,0,398,400,3,34,17,0,399,398,1,0,0,0,400,403,1,0,0,0,401,
	399,1,0,0,0,401,402,1,0,0,0,402,404,1,0,0,0,403,401,1,0,0,0,404,405,5,0,
	0,1,405,1,1,0,0,0,406,407,3,338,169,0,407,408,5,87,0,0,408,409,3,4,2,0,
	409,3,1,0,0,0,410,414,5,128,0,0,411,413,3,6,3,0,412,411,1,0,0,0,413,416,
	1,0,0,0,414,412,1,0,0,0,414,415,1,0,0,0,415,417,1,0,0,0,416,414,1,0,0,0,
	417,435,5,129,0,0,418,422,5,126,0,0,419,421,3,6,3,0,420,419,1,0,0,0,421,
	424,1,0,0,0,422,420,1,0,0,0,422,423,1,0,0,0,423,425,1,0,0,0,424,422,1,0,
	0,0,425,435,5,127,0,0,426,430,5,124,0,0,427,429,3,6,3,0,428,427,1,0,0,0,
	429,432,1,0,0,0,430,428,1,0,0,0,430,431,1,0,0,0,431,433,1,0,0,0,432,430,
	1,0,0,0,433,435,5,125,0,0,434,410,1,0,0,0,434,418,1,0,0,0,434,426,1,0,0,
	0,435,5,1,0,0,0,436,438,3,8,4,0,437,436,1,0,0,0,438,439,1,0,0,0,439,437,
	1,0,0,0,439,440,1,0,0,0,440,443,1,0,0,0,441,443,3,4,2,0,442,437,1,0,0,0,
	442,441,1,0,0,0,443,7,1,0,0,0,444,450,3,382,191,0,445,450,3,384,192,0,446,
	450,3,386,193,0,447,450,3,30,15,0,448,450,5,122,0,0,449,444,1,0,0,0,449,
	445,1,0,0,0,449,446,1,0,0,0,449,447,1,0,0,0,449,448,1,0,0,0,450,9,1,0,0,
	0,451,452,3,338,169,0,452,453,5,87,0,0,453,457,5,128,0,0,454,456,3,6,3,
	0,455,454,1,0,0,0,456,459,1,0,0,0,457,455,1,0,0,0,457,458,1,0,0,0,458,460,
	1,0,0,0,459,457,1,0,0,0,460,461,5,129,0,0,461,462,5,116,0,0,462,487,1,0,
	0,0,463,464,3,338,169,0,464,465,5,87,0,0,465,469,5,126,0,0,466,468,3,6,
	3,0,467,466,1,0,0,0,468,471,1,0,0,0,469,467,1,0,0,0,469,470,1,0,0,0,470,
	472,1,0,0,0,471,469,1,0,0,0,472,473,5,127,0,0,473,474,5,116,0,0,474,487,
	1,0,0,0,475,476,3,338,169,0,476,477,5,87,0,0,477,481,5,124,0,0,478,480,
	3,6,3,0,479,478,1,0,0,0,480,483,1,0,0,0,481,479,1,0,0,0,481,482,1,0,0,0,
	482,484,1,0,0,0,483,481,1,0,0,0,484,485,5,125,0,0,485,487,1,0,0,0,486,451,
	1,0,0,0,486,463,1,0,0,0,486,475,1,0,0,0,487,11,1,0,0,0,488,489,5,54,0,0,
	489,490,5,87,0,0,490,491,3,378,189,0,491,492,3,14,7,0,492,13,1,0,0,0,493,
	494,5,128,0,0,494,495,3,16,8,0,495,496,5,129,0,0,496,497,5,116,0,0,497,
	508,1,0,0,0,498,499,5,126,0,0,499,500,3,16,8,0,500,501,5,127,0,0,501,502,
	5,116,0,0,502,508,1,0,0,0,503,504,5,124,0,0,504,505,3,16,8,0,505,506,5,
	125,0,0,506,508,1,0,0,0,507,493,1,0,0,0,507,498,1,0,0,0,507,503,1,0,0,0,
	508,15,1,0,0,0,509,514,3,18,9,0,510,511,5,116,0,0,511,513,3,18,9,0,512,
	510,1,0,0,0,513,516,1,0,0,0,514,512,1,0,0,0,514,515,1,0,0,0,515,518,1,0,
	0,0,516,514,1,0,0,0,517,519,5,116,0,0,518,517,1,0,0,0,518,519,1,0,0,0,519,
	17,1,0,0,0,520,521,3,20,10,0,521,522,5,120,0,0,522,523,3,32,16,0,523,19,
	1,0,0,0,524,528,5,128,0,0,525,527,3,22,11,0,526,525,1,0,0,0,527,530,1,0,
	0,0,528,526,1,0,0,0,528,529,1,0,0,0,529,531,1,0,0,0,530,528,1,0,0,0,531,
	549,5,129,0,0,532,536,5,126,0,0,533,535,3,22,11,0,534,533,1,0,0,0,535,538,
	1,0,0,0,536,534,1,0,0,0,536,537,1,0,0,0,537,539,1,0,0,0,538,536,1,0,0,0,
	539,549,5,127,0,0,540,544,5,124,0,0,541,543,3,22,11,0,542,541,1,0,0,0,543,
	546,1,0,0,0,544,542,1,0,0,0,544,545,1,0,0,0,545,547,1,0,0,0,546,544,1,0,
	0,0,547,549,5,125,0,0,548,524,1,0,0,0,548,532,1,0,0,0,548,540,1,0,0,0,549,
	21,1,0,0,0,550,552,3,24,12,0,551,550,1,0,0,0,552,553,1,0,0,0,553,551,1,
	0,0,0,553,554,1,0,0,0,554,577,1,0,0,0,555,577,3,20,10,0,556,559,5,122,0,
	0,557,560,3,378,189,0,558,560,5,24,0,0,559,557,1,0,0,0,559,558,1,0,0,0,
	560,561,1,0,0,0,561,562,5,117,0,0,562,577,3,26,13,0,563,564,5,122,0,0,564,
	566,5,128,0,0,565,567,3,22,11,0,566,565,1,0,0,0,567,568,1,0,0,0,568,566,
	1,0,0,0,568,569,1,0,0,0,569,570,1,0,0,0,570,572,5,129,0,0,571,573,3,28,
	14,0,572,571,1,0,0,0,572,573,1,0,0,0,573,574,1,0,0,0,574,575,3,30,15,0,
	575,577,1,0,0,0,576,551,1,0,0,0,576,555,1,0,0,0,576,556,1,0,0,0,576,563,
	1,0,0,0,577,23,1,0,0,0,578,583,3,382,191,0,579,583,3,384,192,0,580,583,
	3,386,193,0,581,583,3,30,15,0,582,578,1,0,0,0,582,579,1,0,0,0,582,580,1,
	0,0,0,582,581,1,0,0,0,583,25,1,0,0,0,584,585,3,378,189,0,585,27,1,0,0,0,
	586,591,3,382,191,0,587,591,3,384,192,0,588,591,3,386,193,0,589,591,5,122,
	0,0,590,586,1,0,0,0,590,587,1,0,0,0,590,588,1,0,0,0,590,589,1,0,0,0,591,
	29,1,0,0,0,592,593,7,0,0,0,593,31,1,0,0,0,594,595,3,4,2,0,595,33,1,0,0,
	0,596,598,3,142,71,0,597,596,1,0,0,0,598,601,1,0,0,0,599,597,1,0,0,0,599,
	600,1,0,0,0,600,604,1,0,0,0,601,599,1,0,0,0,602,605,3,36,18,0,603,605,3,
	38,19,0,604,602,1,0,0,0,604,603,1,0,0,0,605,35,1,0,0,0,606,608,3,376,188,
	0,607,606,1,0,0,0,607,608,1,0,0,0,608,622,1,0,0,0,609,623,3,40,20,0,610,
	623,3,42,21,0,611,623,3,48,24,0,612,623,3,52,26,0,613,623,3,72,36,0,614,
	623,3,74,37,0,615,623,3,88,44,0,616,623,3,100,50,0,617,623,3,102,51,0,618,
	623,3,104,52,0,619,623,3,106,53,0,620,623,3,108,54,0,621,623,3,114,57,0,
	622,609,1,0,0,0,622,610,1,0,0,0,622,611,1,0,0,0,622,612,1,0,0,0,622,613,
	1,0,0,0,622,614,1,0,0,0,622,615,1,0,0,0,622,616,1,0,0,0,622,617,1,0,0,0,
	622,618,1,0,0,0,622,619,1,0,0,0,622,620,1,0,0,0,622,621,1,0,0,0,623,37,
	1,0,0,0,624,627,3,10,5,0,625,627,3,12,6,0,626,624,1,0,0,0,626,625,1,0,0,
	0,627,39,1,0,0,0,628,630,5,32,0,0,629,628,1,0,0,0,629,630,1,0,0,0,630,631,
	1,0,0,0,631,632,5,18,0,0,632,648,3,378,189,0,633,649,5,116,0,0,634,638,
	5,124,0,0,635,637,3,140,70,0,636,635,1,0,0,0,637,640,1,0,0,0,638,636,1,
	0,0,0,638,639,1,0,0,0,639,644,1,0,0,0,640,638,1,0,0,0,641,643,3,34,17,0,
	642,641,1,0,0,0,643,646,1,0,0,0,644,642,1,0,0,0,644,645,1,0,0,0,645,647,
	1,0,0,0,646,644,1,0,0,0,647,649,5,125,0,0,648,633,1,0,0,0,648,634,1,0,0,
	0,649,41,1,0,0,0,650,651,5,8,0,0,651,652,5,5,0,0,652,654,3,44,22,0,653,
	655,3,46,23,0,654,653,1,0,0,0,654,655,1,0,0,0,655,656,1,0,0,0,656,657,5,
	116,0,0,657,43,1,0,0,0,658,661,3,378,189,0,659,661,5,24,0,0,660,658,1,0,
	0,0,660,659,1,0,0,0,661,45,1,0,0,0,662,665,5,1,0,0,663,666,3,378,189,0,
	664,666,5,110,0,0,665,663,1,0,0,0,665,664,1,0,0,0,666,47,1,0,0,0,667,668,
	5,33,0,0,668,669,3,50,25,0,669,670,5,116,0,0,670,49,1,0,0,0,671,673,3,338,
	169,0,672,671,1,0,0,0,672,673,1,0,0,0,673,674,1,0,0,0,674,676,5,118,0,0,
	675,672,1,0,0,0,675,676,1,0,0,0,676,693,1,0,0,0,677,694,5,83,0,0,678,690,
	5,124,0,0,679,684,3,50,25,0,680,681,5,115,0,0,681,683,3,50,25,0,682,680,
	1,0,0,0,683,686,1,0,0,0,684,682,1,0,0,0,684,685,1,0,0,0,685,688,1,0,0,0,
	686,684,1,0,0,0,687,689,5,115,0,0,688,687,1,0,0,0,688,689,1,0,0,0,689,691,
	1,0,0,0,690,679,1,0,0,0,690,691,1,0,0,0,691,692,1,0,0,0,692,694,5,125,0,
	0,693,677,1,0,0,0,693,678,1,0,0,0,694,704,1,0,0,0,695,701,3,338,169,0,696,
	699,5,1,0,0,697,700,3,378,189,0,698,700,5,110,0,0,699,697,1,0,0,0,699,698,
	1,0,0,0,700,702,1,0,0,0,701,696,1,0,0,0,701,702,1,0,0,0,702,704,1,0,0,0,
	703,675,1,0,0,0,703,695,1,0,0,0,704,51,1,0,0,0,705,706,3,54,27,0,706,707,
	5,10,0,0,707,709,3,378,189,0,708,710,3,118,59,0,709,708,1,0,0,0,709,710,
	1,0,0,0,710,711,1,0,0,0,711,713,5,128,0,0,712,714,3,58,29,0,713,712,1,0,
	0,0,713,714,1,0,0,0,714,715,1,0,0,0,715,717,5,129,0,0,716,718,3,70,35,0,
	717,716,1,0,0,0,717,718,1,0,0,0,718,720,1,0,0,0,719,721,3,128,64,0,720,
	719,1,0,0,0,720,721,1,0,0,0,721,724,1,0,0,0,722,725,3,166,83,0,723,725,
	5,116,0,0,724,722,1,0,0,0,724,723,1,0,0,0,725,53,1,0,0,0,726,728,5,3,0,
	0,727,726,1,0,0,0,727,728,1,0,0,0,728,730,1,0,0,0,729,731,5,36,0,0,730,
	729,1,0,0,0,730,731,1,0,0,0,731,733,1,0,0,0,732,734,5,32,0,0,733,732,1,
	0,0,0,733,734,1,0,0,0,734,739,1,0,0,0,735,737,5,8,0,0,736,738,3,56,28,0,
	737,736,1,0,0,0,737,738,1,0,0,0,738,740,1,0,0,0,739,735,1,0,0,0,739,740,
	1,0,0,0,740,55,1,0,0,0,741,742,7,1,0,0,742,57,1,0,0,0,743,745,3,60,30,0,
	744,746,5,115,0,0,745,744,1,0,0,0,745,746,1,0,0,0,746,764,1,0,0,0,747,748,
	3,60,30,0,748,749,5,115,0,0,749,751,1,0,0,0,750,747,1,0,0,0,750,751,1,0,
	0,0,751,752,1,0,0,0,752,757,3,66,33,0,753,754,5,115,0,0,754,756,3,66,33,
	0,755,753,1,0,0,0,756,759,1,0,0,0,757,755,1,0,0,0,757,758,1,0,0,0,758,761,
	1,0,0,0,759,757,1,0,0,0,760,762,5,115,0,0,761,760,1,0,0,0,761,762,1,0,0,
	0,762,764,1,0,0,0,763,743,1,0,0,0,763,750,1,0,0,0,764,59,1,0,0,0,765,767,
	3,142,71,0,766,765,1,0,0,0,767,770,1,0,0,0,768,766,1,0,0,0,768,769,1,0,
	0,0,769,773,1,0,0,0,770,768,1,0,0,0,771,774,3,62,31,0,772,774,3,64,32,0,
	773,771,1,0,0,0,773,772,1,0,0,0,774,61,1,0,0,0,775,777,5,88,0,0,776,778,
	3,336,168,0,777,776,1,0,0,0,777,778,1,0,0,0,778,780,1,0,0,0,779,775,1,0,
	0,0,779,780,1,0,0,0,780,782,1,0,0,0,781,783,5,20,0,0,782,781,1,0,0,0,782,
	783,1,0,0,0,783,784,1,0,0,0,784,785,5,24,0,0,785,63,1,0,0,0,786,788,5,20,
	0,0,787,786,1,0,0,0,787,788,1,0,0,0,788,789,1,0,0,0,789,790,5,24,0,0,790,
	791,5,117,0,0,791,792,3,286,143,0,792,65,1,0,0,0,793,795,3,142,71,0,794,
	793,1,0,0,0,795,798,1,0,0,0,796,794,1,0,0,0,796,797,1,0,0,0,797,802,1,0,
	0,0,798,796,1,0,0,0,799,803,3,68,34,0,800,803,5,113,0,0,801,803,3,286,143,
	0,802,799,1,0,0,0,802,800,1,0,0,0,802,801,1,0,0,0,803,67,1,0,0,0,804,805,
	3,240,120,0,805,808,5,117,0,0,806,809,3,286,143,0,807,809,5,113,0,0,808,
	806,1,0,0,0,808,807,1,0,0,0,809,69,1,0,0,0,810,811,5,119,0,0,811,812,3,
	286,143,0,812,71,1,0,0,0,813,814,5,31,0,0,814,816,3,378,189,0,815,817,3,
	118,59,0,816,815,1,0,0,0,816,817,1,0,0,0,817,819,1,0,0,0,818,820,3,128,
	64,0,819,818,1,0,0,0,819,820,1,0,0,0,820,823,1,0,0,0,821,822,5,102,0,0,
	822,824,3,286,143,0,823,821,1,0,0,0,823,824,1,0,0,0,824,825,1,0,0,0,825,
	826,5,116,0,0,826,73,1,0,0,0,827,830,3,76,38,0,828,830,3,78,39,0,829,827,
	1,0,0,0,829,828,1,0,0,0,830,75,1,0,0,0,831,832,5,27,0,0,832,834,3,378,189,
	0,833,835,3,118,59,0,834,833,1,0,0,0,834,835,1,0,0,0,835,837,1,0,0,0,836,
	838,3,128,64,0,837,836,1,0,0,0,837,838,1,0,0,0,838,845,1,0,0,0,839,841,
	5,124,0,0,840,842,3,80,40,0,841,840,1,0,0,0,841,842,1,0,0,0,842,843,1,0,
	0,0,843,846,5,125,0,0,844,846,5,116,0,0,845,839,1,0,0,0,845,844,1,0,0,0,
	846,77,1,0,0,0,847,848,5,27,0,0,848,850,3,378,189,0,849,851,3,118,59,0,
	850,849,1,0,0,0,850,851,1,0,0,0,851,852,1,0,0,0,852,854,5,128,0,0,853,855,
	3,84,42,0,854,853,1,0,0,0,854,855,1,0,0,0,855,856,1,0,0,0,856,858,5,129,
	0,0,857,859,3,128,64,0,858,857,1,0,0,0,858,859,1,0,0,0,859,860,1,0,0,0,
	860,861,5,116,0,0,861,79,1,0,0,0,862,867,3,82,41,0,863,864,5,115,0,0,864,
	866,3,82,41,0,865,863,1,0,0,0,866,869,1,0,0,0,867,865,1,0,0,0,867,868,1,
	0,0,0,868,871,1,0,0,0,869,867,1,0,0,0,870,872,5,115,0,0,871,870,1,0,0,0,
	871,872,1,0,0,0,872,81,1,0,0,0,873,875,3,142,71,0,874,873,1,0,0,0,875,878,
	1,0,0,0,876,874,1,0,0,0,876,877,1,0,0,0,877,880,1,0,0,0,878,876,1,0,0,0,
	879,881,3,376,188,0,880,879,1,0,0,0,880,881,1,0,0,0,881,882,1,0,0,0,882,
	883,3,378,189,0,883,884,5,117,0,0,884,885,3,286,143,0,885,83,1,0,0,0,886,
	891,3,86,43,0,887,888,5,115,0,0,888,890,3,86,43,0,889,887,1,0,0,0,890,893,
	1,0,0,0,891,889,1,0,0,0,891,892,1,0,0,0,892,895,1,0,0,0,893,891,1,0,0,0,
	894,896,5,115,0,0,895,894,1,0,0,0,895,896,1,0,0,0,896,85,1,0,0,0,897,899,
	3,142,71,0,898,897,1,0,0,0,899,902,1,0,0,0,900,898,1,0,0,0,900,901,1,0,
	0,0,901,904,1,0,0,0,902,900,1,0,0,0,903,905,3,376,188,0,904,903,1,0,0,0,
	904,905,1,0,0,0,905,906,1,0,0,0,906,907,3,286,143,0,907,87,1,0,0,0,908,
	909,5,7,0,0,909,911,3,378,189,0,910,912,3,118,59,0,911,910,1,0,0,0,911,
	912,1,0,0,0,912,914,1,0,0,0,913,915,3,128,64,0,914,913,1,0,0,0,914,915,
	1,0,0,0,915,916,1,0,0,0,916,918,5,124,0,0,917,919,3,90,45,0,918,917,1,0,
	0,0,918,919,1,0,0,0,919,920,1,0,0,0,920,921,5,125,0,0,921,89,1,0,0,0,922,
	927,3,92,46,0,923,924,5,115,0,0,924,926,3,92,46,0,925,923,1,0,0,0,926,929,
	1,0,0,0,927,925,1,0,0,0,927,928,1,0,0,0,928,931,1,0,0,0,929,927,1,0,0,0,
	930,932,5,115,0,0,931,930,1,0,0,0,931,932,1,0,0,0,932,91,1,0,0,0,933,935,
	3,142,71,0,934,933,1,0,0,0,935,938,1,0,0,0,936,934,1,0,0,0,936,937,1,0,
	0,0,937,940,1,0,0,0,938,936,1,0,0,0,939,941,3,376,188,0,940,939,1,0,0,0,
	940,941,1,0,0,0,941,942,1,0,0,0,942,946,3,378,189,0,943,947,3,94,47,0,944,
	947,3,96,48,0,945,947,3,98,49,0,946,943,1,0,0,0,946,944,1,0,0,0,946,945,
	1,0,0,0,946,947,1,0,0,0,947,93,1,0,0,0,948,950,5,128,0,0,949,951,3,84,42,
	0,950,949,1,0,0,0,950,951,1,0,0,0,951,952,1,0,0,0,952,953,5,129,0,0,953,
	95,1,0,0,0,954,956,5,124,0,0,955,957,3,80,40,0,956,955,1,0,0,0,956,957,
	1,0,0,0,957,958,1,0,0,0,958,959,5,125,0,0,959,97,1,0,0,0,960,961,5,102,
	0,0,961,962,3,154,77,0,962,99,1,0,0,0,963,964,5,52,0,0,964,966,3,378,189,
	0,965,967,3,118,59,0,966,965,1,0,0,0,966,967,1,0,0,0,967,969,1,0,0,0,968,
	970,3,128,64,0,969,968,1,0,0,0,969,970,1,0,0,0,970,971,1,0,0,0,971,972,
	5,124,0,0,972,973,3,80,40,0,973,974,5,125,0,0,974,101,1,0,0,0,975,978,5,
	3,0,0,976,979,3,378,189,0,977,979,5,110,0,0,978,976,1,0,0,0,978,977,1,0,
	0,0,979,980,1,0,0,0,980,981,5,117,0,0,981,984,3,286,143,0,982,983,5,102,
	0,0,983,985,3,154,77,0,984,982,1,0,0,0,984,985,1,0,0,0,985,986,1,0,0,0,
	986,987,5,116,0,0,987,103,1,0,0,0,988,990,5,26,0,0,989,991,5,20,0,0,990,
	989,1,0,0,0,990,991,1,0,0,0,991,992,1,0,0,0,992,993,3,378,189,0,993,994,
	5,117,0,0,994,997,3,286,143,0,995,996,5,102,0,0,996,998,3,154,77,0,997,
	995,1,0,0,0,997,998,1,0,0,0,998,999,1,0,0,0,999,1000,5,116,0,0,1000,105,
	1,0,0,0,1001,1003,5,32,0,0,1002,1001,1,0,0,0,1002,1003,1,0,0,0,1003,1004,
	1,0,0,0,1004,1005,5,29,0,0,1005,1007,3,378,189,0,1006,1008,3,118,59,0,1007,
	1006,1,0,0,0,1007,1008,1,0,0,0,1008,1013,1,0,0,0,1009,1011,5,117,0,0,1010,
	1012,3,328,164,0,1011,1010,1,0,0,0,1011,1012,1,0,0,0,1012,1014,1,0,0,0,
	1013,1009,1,0,0,0,1013,1014,1,0,0,0,1014,1016,1,0,0,0,1015,1017,3,128,64,
	0,1016,1015,1,0,0,0,1016,1017,1,0,0,0,1017,1018,1,0,0,0,1018,1022,5,124,
	0,0,1019,1021,3,140,70,0,1020,1019,1,0,0,0,1021,1024,1,0,0,0,1022,1020,
	1,0,0,0,1022,1023,1,0,0,0,1023,1028,1,0,0,0,1024,1022,1,0,0,0,1025,1027,
	3,138,69,0,1026,1025,1,0,0,0,1027,1030,1,0,0,0,1028,1026,1,0,0,0,1028,1029,
	1,0,0,0,1029,1031,1,0,0,0,1030,1028,1,0,0,0,1031,1032,5,125,0,0,1032,107,
	1,0,0,0,1033,1036,3,110,55,0,1034,1036,3,112,56,0,1035,1033,1,0,0,0,1035,
	1034,1,0,0,0,1036,109,1,0,0,0,1037,1039,5,13,0,0,1038,1040,3,118,59,0,1039,
	1038,1,0,0,0,1039,1040,1,0,0,0,1040,1041,1,0,0,0,1041,1043,3,286,143,0,
	1042,1044,3,128,64,0,1043,1042,1,0,0,0,1043,1044,1,0,0,0,1044,1045,1,0,
	0,0,1045,1049,5,124,0,0,1046,1048,3,140,70,0,1047,1046,1,0,0,0,1048,1051,
	1,0,0,0,1049,1047,1,0,0,0,1049,1050,1,0,0,0,1050,1055,1,0,0,0,1051,1049,
	1,0,0,0,1052,1054,3,138,69,0,1053,1052,1,0,0,0,1054,1057,1,0,0,0,1055,1053,
	1,0,0,0,1055,1056,1,0,0,0,1056,1058,1,0,0,0,1057,1055,1,0,0,0,1058,1059,
	5,125,0,0,1059,111,1,0,0,0,1060,1062,5,32,0,0,1061,1060,1,0,0,0,1061,1062,
	1,0,0,0,1062,1063,1,0,0,0,1063,1065,5,13,0,0,1064,1066,3,118,59,0,1065,
	1064,1,0,0,0,1065,1066,1,0,0,0,1066,1068,1,0,0,0,1067,1069,5,87,0,0,1068,
	1067,1,0,0,0,1068,1069,1,0,0,0,1069,1070,1,0,0,0,1070,1071,3,368,184,0,
	1071,1072,5,11,0,0,1072,1074,3,286,143,0,1073,1075,3,128,64,0,1074,1073,
	1,0,0,0,1074,1075,1,0,0,0,1075,1076,1,0,0,0,1076,1080,5,124,0,0,1077,1079,
	3,140,70,0,1078,1077,1,0,0,0,1079,1082,1,0,0,0,1080,1078,1,0,0,0,1080,1081,
	1,0,0,0,1081,1086,1,0,0,0,1082,1080,1,0,0,0,1083,1085,3,138,69,0,1084,1083,
	1,0,0,0,1085,1088,1,0,0,0,1086,1084,1,0,0,0,1086,1087,1,0,0,0,1087,1089,
	1,0,0,0,1088,1086,1,0,0,0,1089,1090,5,125,0,0,1090,113,1,0,0,0,1091,1093,
	5,32,0,0,1092,1091,1,0,0,0,1092,1093,1,0,0,0,1093,1094,1,0,0,0,1094,1096,
	5,8,0,0,1095,1097,3,56,28,0,1096,1095,1,0,0,0,1096,1097,1,0,0,0,1097,1098,
	1,0,0,0,1098,1102,5,124,0,0,1099,1101,3,140,70,0,1100,1099,1,0,0,0,1101,
	1104,1,0,0,0,1102,1100,1,0,0,0,1102,1103,1,0,0,0,1103,1108,1,0,0,0,1104,
	1102,1,0,0,0,1105,1107,3,116,58,0,1106,1105,1,0,0,0,1107,1110,1,0,0,0,1108,
	1106,1,0,0,0,1108,1109,1,0,0,0,1109,1111,1,0,0,0,1110,1108,1,0,0,0,1111,
	1112,5,125,0,0,1112,115,1,0,0,0,1113,1115,3,142,71,0,1114,1113,1,0,0,0,
	1115,1118,1,0,0,0,1116,1114,1,0,0,0,1116,1117,1,0,0,0,1117,1127,1,0,0,0,
	1118,1116,1,0,0,0,1119,1128,3,10,5,0,1120,1122,3,376,188,0,1121,1120,1,
	0,0,0,1121,1122,1,0,0,0,1122,1125,1,0,0,0,1123,1126,3,104,52,0,1124,1126,
	3,52,26,0,1125,1123,1,0,0,0,1125,1124,1,0,0,0,1126,1128,1,0,0,0,1127,1119,
	1,0,0,0,1127,1121,1,0,0,0,1128,117,1,0,0,0,1129,1142,5,106,0,0,1130,1131,
	3,120,60,0,1131,1132,5,115,0,0,1132,1134,1,0,0,0,1133,1130,1,0,0,0,1134,
	1137,1,0,0,0,1135,1133,1,0,0,0,1135,1136,1,0,0,0,1136,1138,1,0,0,0,1137,
	1135,1,0,0,0,1138,1140,3,120,60,0,1139,1141,5,115,0,0,1140,1139,1,0,0,0,
	1140,1141,1,0,0,0,1141,1143,1,0,0,0,1142,1135,1,0,0,0,1142,1143,1,0,0,0,
	1143,1144,1,0,0,0,1144,1145,5,105,0,0,1145,119,1,0,0,0,1146,1148,3,142,
	71,0,1147,1146,1,0,0,0,1148,1151,1,0,0,0,1149,1147,1,0,0,0,1149,1150,1,
	0,0,0,1150,1155,1,0,0,0,1151,1149,1,0,0,0,1152,1156,3,122,61,0,1153,1156,
	3,124,62,0,1154,1156,3,126,63,0,1155,1152,1,0,0,0,1155,1153,1,0,0,0,1155,
	1154,1,0,0,0,1156,121,1,0,0,0,1157,1159,3,142,71,0,1158,1157,1,0,0,0,1158,
	1159,1,0,0,0,1159,1160,1,0,0,0,1160,1163,5,80,0,0,1161,1162,5,117,0,0,1162,
	1164,3,334,167,0,1163,1161,1,0,0,0,1163,1164,1,0,0,0,1164,123,1,0,0,0,1165,
	1167,3,142,71,0,1166,1165,1,0,0,0,1166,1167,1,0,0,0,1167,1168,1,0,0,0,1168,
	1173,3,378,189,0,1169,1171,5,117,0,0,1170,1172,3,328,164,0,1171,1170,1,
	0,0,0,1171,1172,1,0,0,0,1172,1174,1,0,0,0,1173,1169,1,0,0,0,1173,1174,1,
	0,0,0,1174,1177,1,0,0,0,1175,1176,5,102,0,0,1176,1178,3,286,143,0,1177,
	1175,1,0,0,0,1177,1178,1,0,0,0,1178,125,1,0,0,0,1179,1180,5,3,0,0,1180,
	1181,3,378,189,0,1181,1182,5,117,0,0,1182,1183,3,286,143,0,1183,127,1,0,
	0,0,1184,1190,5,34,0,0,1185,1186,3,130,65,0,1186,1187,5,115,0,0,1187,1189,
	1,0,0,0,1188,1185,1,0,0,0,1189,1192,1,0,0,0,1190,1188,1,0,0,0,1190,1191,
	1,0,0,0,1191,1194,1,0,0,0,1192,1190,1,0,0,0,1193,1195,3,130,65,0,1194,1193,
	1,0,0,0,1194,1195,1,0,0,0,1195,129,1,0,0,0,1196,1199,3,132,66,0,1197,1199,
	3,134,67,0,1198,1196,1,0,0,0,1198,1197,1,0,0,0,1199,131,1,0,0,0,1200,1201,
	3,336,168,0,1201,1202,5,117,0,0,1202,1203,3,334,167,0,1203,133,1,0,0,0,
	1204,1206,3,136,68,0,1205,1204,1,0,0,0,1205,1206,1,0,0,0,1206,1207,1,0,
	0,0,1207,1208,3,286,143,0,1208,1210,5,117,0,0,1209,1211,3,328,164,0,1210,
	1209,1,0,0,0,1210,1211,1,0,0,0,1211,135,1,0,0,0,1212,1213,5,11,0,0,1213,
	1214,3,118,59,0,1214,137,1,0,0,0,1215,1217,3,142,71,0,1216,1215,1,0,0,0,
	1217,1220,1,0,0,0,1218,1216,1,0,0,0,1218,1219,1,0,0,0,1219,1230,1,0,0,0,
	1220,1218,1,0,0,0,1221,1231,3,10,5,0,1222,1224,3,376,188,0,1223,1222,1,
	0,0,0,1223,1224,1,0,0,0,1224,1228,1,0,0,0,1225,1229,3,72,36,0,1226,1229,
	3,102,51,0,1227,1229,3,52,26,0,1228,1225,1,0,0,0,1228,1226,1,0,0,0,1228,
	1227,1,0,0,0,1229,1231,1,0,0,0,1230,1221,1,0,0,0,1230,1223,1,0,0,0,1231,
	139,1,0,0,0,1232,1233,5,121,0,0,1233,1234,5,87,0,0,1234,1235,5,126,0,0,
	1235,1236,3,144,72,0,1236,1237,5,127,0,0,1237,141,1,0,0,0,1238,1239,5,121,
	0,0,1239,1240,5,126,0,0,1240,1241,3,144,72,0,1241,1242,5,127,0,0,1242,143,
	1,0,0,0,1243,1245,3,338,169,0,1244,1246,3,146,73,0,1245,1244,1,0,0,0,1245,
	1246,1,0,0,0,1246,145,1,0,0,0,1247,1251,3,4,2,0,1248,1249,5,102,0,0,1249,
	1251,3,162,81,0,1250,1247,1,0,0,0,1250,1248,1,0,0,0,1251,147,1,0,0,0,1252,
	1258,5,116,0,0,1253,1258,3,34,17,0,1254,1258,3,150,75,0,1255,1258,3,152,
	76,0,1256,1258,3,10,5,0,1257,1252,1,0,0,0,1257,1253,1,0,0,0,1257,1254,1,
	0,0,0,1257,1255,1,0,0,0,1257,1256,1,0,0,0,1258,149,1,0,0,0,1259,1261,3,
	142,71,0,1260,1259,1,0,0,0,1261,1264,1,0,0,0,1262,1260,1,0,0,0,1262,1263,
	1,0,0,0,1263,1265,1,0,0,0,1264,1262,1,0,0,0,1265,1266,5,15,0,0,1266,1269,
	3,242,121,0,1267,1268,5,117,0,0,1268,1270,3,286,143,0,1269,1267,1,0,0,0,
	1269,1270,1,0,0,0,1270,1277,1,0,0,0,1271,1272,5,102,0,0,1272,1275,3,154,
	77,0,1273,1274,5,6,0,0,1274,1276,3,166,83,0,1275,1273,1,0,0,0,1275,1276,
	1,0,0,0,1276,1278,1,0,0,0,1277,1271,1,0,0,0,1277,1278,1,0,0,0,1278,1279,
	1,0,0,0,1279,1280,5,116,0,0,1280,151,1,0,0,0,1281,1282,3,154,77,0,1282,
	1283,5,116,0,0,1283,1289,1,0,0,0,1284,1286,3,160,80,0,1285,1287,5,116,0,
	0,1286,1285,1,0,0,0,1286,1287,1,0,0,0,1287,1289,1,0,0,0,1288,1281,1,0,0,
	0,1288,1284,1,0,0,0,1289,153,1,0,0,0,1290,1292,6,77,-1,0,1291,1293,3,142,
	71,0,1292,1291,1,0,0,0,1293,1294,1,0,0,0,1294,1292,1,0,0,0,1294,1295,1,
	0,0,0,1295,1296,1,0,0,0,1296,1297,3,154,77,40,1297,1371,1,0,0,0,1298,1371,
	3,162,81,0,1299,1371,3,164,82,0,1300,1302,7,2,0,0,1301,1303,5,20,0,0,1302,
	1301,1,0,0,0,1302,1303,1,0,0,0,1303,1304,1,0,0,0,1304,1371,3,154,77,30,
	1305,1306,5,83,0,0,1306,1371,3,154,77,29,1307,1308,7,3,0,0,1308,1371,3,
	154,77,28,1309,1311,5,112,0,0,1310,1312,3,154,77,0,1311,1310,1,0,0,0,1311,
	1312,1,0,0,0,1312,1371,1,0,0,0,1313,1314,5,114,0,0,1314,1371,3,154,77,15,
	1315,1317,5,4,0,0,1316,1318,5,80,0,0,1317,1316,1,0,0,0,1317,1318,1,0,0,
	0,1318,1320,1,0,0,0,1319,1321,3,154,77,0,1320,1319,1,0,0,0,1320,1321,1,
	0,0,0,1321,1371,1,0,0,0,1322,1324,5,2,0,0,1323,1325,5,80,0,0,1324,1323,
	1,0,0,0,1324,1325,1,0,0,0,1325,1327,1,0,0,0,1326,1328,3,154,77,0,1327,1326,
	1,0,0,0,1327,1328,1,0,0,0,1328,1371,1,0,0,0,1329,1331,5,23,0,0,1330,1332,
	3,154,77,0,1331,1330,1,0,0,0,1331,1332,1,0,0,0,1332,1371,1,0,0,0,1333,1337,
	5,128,0,0,1334,1336,3,140,70,0,1335,1334,1,0,0,0,1336,1339,1,0,0,0,1337,
	1335,1,0,0,0,1337,1338,1,0,0,0,1338,1340,1,0,0,0,1339,1337,1,0,0,0,1340,
	1341,3,154,77,0,1341,1342,5,129,0,0,1342,1371,1,0,0,0,1343,1347,5,126,0,
	0,1344,1346,3,140,70,0,1345,1344,1,0,0,0,1346,1349,1,0,0,0,1347,1345,1,
	0,0,0,1347,1348,1,0,0,0,1348,1351,1,0,0,0,1349,1347,1,0,0,0,1350,1352,3,
	174,87,0,1351,1350,1,0,0,0,1351,1352,1,0,0,0,1352,1353,1,0,0,0,1353,1371,
	5,127,0,0,1354,1358,5,128,0,0,1355,1357,3,140,70,0,1356,1355,1,0,0,0,1357,
	1360,1,0,0,0,1358,1356,1,0,0,0,1358,1359,1,0,0,0,1359,1362,1,0,0,0,1360,
	1358,1,0,0,0,1361,1363,3,176,88,0,1362,1361,1,0,0,0,1362,1363,1,0,0,0,1363,
	1364,1,0,0,0,1364,1371,5,129,0,0,1365,1371,3,180,90,0,1366,1371,3,194,97,
	0,1367,1371,3,208,104,0,1368,1371,3,160,80,0,1369,1371,3,2,1,0,1370,1290,
	1,0,0,0,1370,1298,1,0,0,0,1370,1299,1,0,0,0,1370,1300,1,0,0,0,1370,1305,
	1,0,0,0,1370,1307,1,0,0,0,1370,1309,1,0,0,0,1370,1313,1,0,0,0,1370,1315,
	1,0,0,0,1370,1322,1,0,0,0,1370,1329,1,0,0,0,1370,1333,1,0,0,0,1370,1343,
	1,0,0,0,1370,1354,1,0,0,0,1370,1365,1,0,0,0,1370,1366,1,0,0,0,1370,1367,
	1,0,0,0,1370,1368,1,0,0,0,1370,1369,1,0,0,0,1371,1455,1,0,0,0,1372,1373,
	10,26,0,0,1373,1374,7,4,0,0,1374,1454,3,154,77,27,1375,1376,10,25,0,0,1376,
	1377,7,5,0,0,1377,1454,3,154,77,26,1378,1381,10,24,0,0,1379,1382,3,388,
	194,0,1380,1382,3,390,195,0,1381,1379,1,0,0,0,1381,1380,1,0,0,0,1382,1383,
	1,0,0,0,1383,1384,3,154,77,25,1384,1454,1,0,0,0,1385,1386,10,23,0,0,1386,
	1387,5,88,0,0,1387,1454,3,154,77,24,1388,1389,10,22,0,0,1389,1390,5,86,
	0,0,1390,1454,3,154,77,23,1391,1392,10,21,0,0,1392,1393,5,89,0,0,1393,1454,
	3,154,77,22,1394,1395,10,20,0,0,1395,1396,3,156,78,0,1396,1397,3,154,77,
	21,1397,1454,1,0,0,0,1398,1399,10,19,0,0,1399,1400,5,90,0,0,1400,1454,3,
	154,77,20,1401,1402,10,18,0,0,1402,1403,5,91,0,0,1403,1454,3,154,77,19,
	1404,1405,10,14,0,0,1405,1406,5,114,0,0,1406,1454,3,154,77,15,1407,1408,
	10,13,0,0,1408,1409,5,102,0,0,1409,1454,3,154,77,14,1410,1411,10,12,0,0,
	1411,1412,3,158,79,0,1412,1413,3,154,77,13,1413,1454,1,0,0,0,1414,1415,
	10,37,0,0,1415,1416,5,111,0,0,1416,1417,3,344,172,0,1417,1419,5,128,0,0,
	1418,1420,3,206,103,0,1419,1418,1,0,0,0,1419,1420,1,0,0,0,1420,1421,1,0,
	0,0,1421,1422,5,129,0,0,1422,1454,1,0,0,0,1423,1424,10,36,0,0,1424,1425,
	5,111,0,0,1425,1454,3,378,189,0,1426,1427,10,35,0,0,1427,1428,5,111,0,0,
	1428,1454,3,178,89,0,1429,1430,10,34,0,0,1430,1431,5,111,0,0,1431,1454,
	5,37,0,0,1432,1433,10,33,0,0,1433,1435,5,128,0,0,1434,1436,3,206,103,0,
	1435,1434,1,0,0,0,1435,1436,1,0,0,0,1436,1437,1,0,0,0,1437,1454,5,129,0,
	0,1438,1439,10,32,0,0,1439,1440,5,126,0,0,1440,1441,3,154,77,0,1441,1442,
	5,127,0,0,1442,1454,1,0,0,0,1443,1444,10,31,0,0,1444,1454,5,123,0,0,1445,
	1446,10,27,0,0,1446,1447,5,1,0,0,1447,1454,3,288,144,0,1448,1449,10,17,
	0,0,1449,1451,5,112,0,0,1450,1452,3,154,77,0,1451,1450,1,0,0,0,1451,1452,
	1,0,0,0,1452,1454,1,0,0,0,1453,1372,1,0,0,0,1453,1375,1,0,0,0,1453,1378,
	1,0,0,0,1453,1385,1,0,0,0,1453,1388,1,0,0,0,1453,1391,1,0,0,0,1453,1394,
	1,0,0,0,1453,1398,1,0,0,0,1453,1401,1,0,0,0,1453,1404,1,0,0,0,1453,1407,
	1,0,0,0,1453,1410,1,0,0,0,1453,1414,1,0,0,0,1453,1423,1,0,0,0,1453,1426,
	1,0,0,0,1453,1429,1,0,0,0,1453,1432,1,0,0,0,1453,1438,1,0,0,0,1453,1443,
	1,0,0,0,1453,1445,1,0,0,0,1453,1448,1,0,0,0,1454,1457,1,0,0,0,1455,1453,
	1,0,0,0,1455,1456,1,0,0,0,1456,155,1,0,0,0,1457,1455,1,0,0,0,1458,1459,
	7,6,0,0,1459,157,1,0,0,0,1460,1461,7,7,0,0,1461,159,1,0,0,0,1462,1464,3,
	142,71,0,1463,1462,1,0,0,0,1464,1465,1,0,0,0,1465,1463,1,0,0,0,1465,1466,
	1,0,0,0,1466,1467,1,0,0,0,1467,1468,3,160,80,0,1468,1480,1,0,0,0,1469,1480,
	3,166,83,0,1470,1471,3,224,112,0,1471,1472,3,166,83,0,1472,1480,1,0,0,0,
	1473,1480,3,170,85,0,1474,1480,3,172,86,0,1475,1480,3,214,107,0,1476,1480,
	3,226,113,0,1477,1480,3,228,114,0,1478,1480,3,230,115,0,1479,1463,1,0,0,
	0,1479,1469,1,0,0,0,1479,1470,1,0,0,0,1479,1473,1,0,0,0,1479,1474,1,0,0,
	0,1479,1475,1,0,0,0,1479,1476,1,0,0,0,1479,1477,1,0,0,0,1479,1478,1,0,0,
	0,1480,161,1,0,0,0,1481,1482,7,8,0,0,1482,163,1,0,0,0,1483,1486,3,342,171,
	0,1484,1486,3,362,181,0,1485,1483,1,0,0,0,1485,1484,1,0,0,0,1486,165,1,
	0,0,0,1487,1491,5,124,0,0,1488,1490,3,140,70,0,1489,1488,1,0,0,0,1490,1493,
	1,0,0,0,1491,1489,1,0,0,0,1491,1492,1,0,0,0,1492,1495,1,0,0,0,1493,1491,
	1,0,0,0,1494,1496,3,168,84,0,1495,1494,1,0,0,0,1495,1496,1,0,0,0,1496,1497,
	1,0,0,0,1497,1498,5,125,0,0,1498,167,1,0,0,0,1499,1501,3,148,74,0,1500,
	1499,1,0,0,0,1501,1502,1,0,0,0,1502,1500,1,0,0,0,1502,1503,1,0,0,0,1503,
	1505,1,0,0,0,1504,1506,3,154,77,0,1505,1504,1,0,0,0,1505,1506,1,0,0,0,1506,
	1509,1,0,0,0,1507,1509,3,154,77,0,1508,1500,1,0,0,0,1508,1507,1,0,0,0,1509,
	169,1,0,0,0,1510,1512,5,36,0,0,1511,1513,5,19,0,0,1512,1511,1,0,0,0,1512,
	1513,1,0,0,0,1513,1514,1,0,0,0,1514,1515,3,166,83,0,1515,171,1,0,0,0,1516,
	1517,5,32,0,0,1517,1518,3,166,83,0,1518,173,1,0,0,0,1519,1524,3,154,77,
	0,1520,1521,5,115,0,0,1521,1523,3,154,77,0,1522,1520,1,0,0,0,1523,1526,
	1,0,0,0,1524,1522,1,0,0,0,1524,1525,1,0,0,0,1525,1528,1,0,0,0,1526,1524,
	1,0,0,0,1527,1529,5,115,0,0,1528,1527,1,0,0,0,1528,1529,1,0,0,0,1529,1535,
	1,0,0,0,1530,1531,3,154,77,0,1531,1532,5,116,0,0,1532,1533,3,154,77,0,1533,
	1535,1,0,0,0,1534,1519,1,0,0,0,1534,1530,1,0,0,0,1535,175,1,0,0,0,1536,
	1537,3,154,77,0,1537,1538,5,115,0,0,1538,1540,1,0,0,0,1539,1536,1,0,0,0,
	1540,1541,1,0,0,0,1541,1539,1,0,0,0,1541,1542,1,0,0,0,1542,1544,1,0,0,0,
	1543,1545,3,154,77,0,1544,1543,1,0,0,0,1544,1545,1,0,0,0,1545,177,1,0,0,
	0,1546,1547,5,74,0,0,1547,179,1,0,0,0,1548,1552,3,182,91,0,1549,1552,3,
	190,95,0,1550,1552,3,192,96,0,1551,1548,1,0,0,0,1551,1549,1,0,0,0,1551,
	1550,1,0,0,0,1552,181,1,0,0,0,1553,1554,3,342,171,0,1554,1558,5,124,0,0,
	1555,1557,3,140,70,0,1556,1555,1,0,0,0,1557,1560,1,0,0,0,1558,1556,1,0,
	0,0,1558,1559,1,0,0,0,1559,1563,1,0,0,0,1560,1558,1,0,0,0,1561,1564,3,184,
	92,0,1562,1564,3,188,94,0,1563,1561,1,0,0,0,1563,1562,1,0,0,0,1563,1564,
	1,0,0,0,1564,1565,1,0,0,0,1565,1566,5,125,0,0,1566,183,1,0,0,0,1567,1572,
	3,186,93,0,1568,1569,5,115,0,0,1569,1571,3,186,93,0,1570,1568,1,0,0,0,1571,
	1574,1,0,0,0,1572,1570,1,0,0,0,1572,1573,1,0,0,0,1573,1580,1,0,0,0,1574,
	1572,1,0,0,0,1575,1576,5,115,0,0,1576,1581,3,188,94,0,1577,1579,5,115,0,
	0,1578,1577,1,0,0,0,1578,1579,1,0,0,0,1579,1581,1,0,0,0,1580,1575,1,0,0,
	0,1580,1578,1,0,0,0,1581,185,1,0,0,0,1582,1584,3,142,71,0,1583,1582,1,0,
	0,0,1584,1587,1,0,0,0,1585,1583,1,0,0,0,1585,1586,1,0,0,0,1586,1596,1,0,
	0,0,1587,1585,1,0,0,0,1588,1597,3,378,189,0,1589,1592,3,378,189,0,1590,
	1592,3,178,89,0,1591,1589,1,0,0,0,1591,1590,1,0,0,0,1592,1593,1,0,0,0,1593,
	1594,5,117,0,0,1594,1595,3,154,77,0,1595,1597,1,0,0,0,1596,1588,1,0,0,0,
	1596,1591,1,0,0,0,1597,187,1,0,0,0,1598,1599,5,112,0,0,1599,1600,3,154,
	77,0,1600,189,1,0,0,0,1601,1602,3,342,171,0,1602,1606,5,128,0,0,1603,1605,
	3,140,70,0,1604,1603,1,0,0,0,1605,1608,1,0,0,0,1606,1604,1,0,0,0,1606,1607,
	1,0,0,0,1607,1620,1,0,0,0,1608,1606,1,0,0,0,1609,1614,3,154,77,0,1610,1611,
	5,115,0,0,1611,1613,3,154,77,0,1612,1610,1,0,0,0,1613,1616,1,0,0,0,1614,
	1612,1,0,0,0,1614,1615,1,0,0,0,1615,1618,1,0,0,0,1616,1614,1,0,0,0,1617,
	1619,5,115,0,0,1618,1617,1,0,0,0,1618,1619,1,0,0,0,1619,1621,1,0,0,0,1620,
	1609,1,0,0,0,1620,1621,1,0,0,0,1621,1622,1,0,0,0,1622,1623,5,129,0,0,1623,
	191,1,0,0,0,1624,1625,3,342,171,0,1625,193,1,0,0,0,1626,1630,3,196,98,0,
	1627,1630,3,202,101,0,1628,1630,3,204,102,0,1629,1626,1,0,0,0,1629,1627,
	1,0,0,0,1629,1628,1,0,0,0,1630,195,1,0,0,0,1631,1632,3,342,171,0,1632,1634,
	5,124,0,0,1633,1635,3,198,99,0,1634,1633,1,0,0,0,1634,1635,1,0,0,0,1635,
	1636,1,0,0,0,1636,1637,5,125,0,0,1637,197,1,0,0,0,1638,1643,3,200,100,0,
	1639,1640,5,115,0,0,1640,1642,3,200,100,0,1641,1639,1,0,0,0,1642,1645,1,
	0,0,0,1643,1641,1,0,0,0,1643,1644,1,0,0,0,1644,1647,1,0,0,0,1645,1643,1,
	0,0,0,1646,1648,5,115,0,0,1647,1646,1,0,0,0,1647,1648,1,0,0,0,1648,199,
	1,0,0,0,1649,1658,3,378,189,0,1650,1653,3,378,189,0,1651,1653,3,178,89,
	0,1652,1650,1,0,0,0,1652,1651,1,0,0,0,1653,1654,1,0,0,0,1654,1655,5,117,
	0,0,1655,1656,3,154,77,0,1656,1658,1,0,0,0,1657,1649,1,0,0,0,1657,1652,
	1,0,0,0,1658,201,1,0,0,0,1659,1660,3,342,171,0,1660,1672,5,128,0,0,1661,
	1666,3,154,77,0,1662,1663,5,115,0,0,1663,1665,3,154,77,0,1664,1662,1,0,
	0,0,1665,1668,1,0,0,0,1666,1664,1,0,0,0,1666,1667,1,0,0,0,1667,1670,1,0,
	0,0,1668,1666,1,0,0,0,1669,1671,5,115,0,0,1670,1669,1,0,0,0,1670,1671,1,
	0,0,0,1671,1673,1,0,0,0,1672,1661,1,0,0,0,1672,1673,1,0,0,0,1673,1674,1,
	0,0,0,1674,1675,5,129,0,0,1675,203,1,0,0,0,1676,1677,3,342,171,0,1677,205,
	1,0,0,0,1678,1683,3,154,77,0,1679,1680,5,115,0,0,1680,1682,3,154,77,0,1681,
	1679,1,0,0,0,1682,1685,1,0,0,0,1683,1681,1,0,0,0,1683,1684,1,0,0,0,1684,
	1687,1,0,0,0,1685,1683,1,0,0,0,1686,1688,5,115,0,0,1687,1686,1,0,0,0,1687,
	1688,1,0,0,0,1688,207,1,0,0,0,1689,1691,5,19,0,0,1690,1689,1,0,0,0,1690,
	1691,1,0,0,0,1691,1698,1,0,0,0,1692,1699,5,91,0,0,1693,1695,5,89,0,0,1694,
	1696,3,210,105,0,1695,1694,1,0,0,0,1695,1696,1,0,0,0,1696,1697,1,0,0,0,
	1697,1699,5,89,0,0,1698,1692,1,0,0,0,1698,1693,1,0,0,0,1699,1705,1,0,0,
	0,1700,1706,3,154,77,0,1701,1702,5,119,0,0,1702,1703,3,288,144,0,1703,1704,
	3,166,83,0,1704,1706,1,0,0,0,1705,1700,1,0,0,0,1705,1701,1,0,0,0,1706,209,
	1,0,0,0,1707,1712,3,212,106,0,1708,1709,5,115,0,0,1709,1711,3,212,106,0,
	1710,1708,1,0,0,0,1711,1714,1,0,0,0,1712,1710,1,0,0,0,1712,1713,1,0,0,0,
	1713,1716,1,0,0,0,1714,1712,1,0,0,0,1715,1717,5,115,0,0,1716,1715,1,0,0,
	0,1716,1717,1,0,0,0,1717,211,1,0,0,0,1718,1720,3,142,71,0,1719,1718,1,0,
	0,0,1720,1723,1,0,0,0,1721,1719,1,0,0,0,1721,1722,1,0,0,0,1722,1724,1,0,
	0,0,1723,1721,1,0,0,0,1724,1727,3,242,121,0,1725,1726,5,117,0,0,1726,1728,
	3,286,143,0,1727,1725,1,0,0,0,1727,1728,1,0,0,0,1728,213,1,0,0,0,1729,1731,
	3,224,112,0,1730,1729,1,0,0,0,1730,1731,1,0,0,0,1731,1736,1,0,0,0,1732,
	1737,3,216,108,0,1733,1737,3,218,109,0,1734,1737,3,220,110,0,1735,1737,
	3,222,111,0,1736,1732,1,0,0,0,1736,1733,1,0,0,0,1736,1734,1,0,0,0,1736,
	1735,1,0,0,0,1737,215,1,0,0,0,1738,1739,5,16,0,0,1739,1740,3,166,83,0,1740,
	217,1,0,0,0,1741,1742,5,35,0,0,1742,1743,3,154,77,0,1743,1744,3,166,83,
	0,1744,219,1,0,0,0,1745,1746,5,35,0,0,1746,1747,5,15,0,0,1747,1748,3,240,
	120,0,1748,1749,5,102,0,0,1749,1750,3,154,77,0,1750,1751,3,166,83,0,1751,
	221,1,0,0,0,1752,1753,5,11,0,0,1753,1754,3,240,120,0,1754,1755,5,14,0,0,
	1755,1756,3,154,77,0,1756,1757,3,166,83,0,1757,223,1,0,0,0,1758,1759,5,
	80,0,0,1759,1760,5,117,0,0,1760,225,1,0,0,0,1761,1762,5,12,0,0,1762,1763,
	3,154,77,0,1763,1770,3,166,83,0,1764,1768,5,6,0,0,1765,1769,3,166,83,0,
	1766,1769,3,226,113,0,1767,1769,3,228,114,0,1768,1765,1,0,0,0,1768,1766,
	1,0,0,0,1768,1767,1,0,0,0,1769,1771,1,0,0,0,1770,1764,1,0,0,0,1770,1771,
	1,0,0,0,1771,227,1,0,0,0,1772,1773,5,12,0,0,1773,1774,5,15,0,0,1774,1775,
	3,240,120,0,1775,1776,5,102,0,0,1776,1777,3,154,77,0,1777,1784,3,166,83,
	0,1778,1782,5,6,0,0,1779,1783,3,166,83,0,1780,1783,3,226,113,0,1781,1783,
	3,228,114,0,1782,1779,1,0,0,0,1782,1780,1,0,0,0,1782,1781,1,0,0,0,1783,
	1785,1,0,0,0,1784,1778,1,0,0,0,1784,1785,1,0,0,0,1785,229,1,0,0,0,1786,
	1787,5,17,0,0,1787,1788,3,154,77,0,1788,1792,5,124,0,0,1789,1791,3,140,
	70,0,1790,1789,1,0,0,0,1791,1794,1,0,0,0,1792,1790,1,0,0,0,1792,1793,1,
	0,0,0,1793,1796,1,0,0,0,1794,1792,1,0,0,0,1795,1797,3,232,116,0,1796,1795,
	1,0,0,0,1796,1797,1,0,0,0,1797,1798,1,0,0,0,1798,1799,5,125,0,0,1799,231,
	1,0,0,0,1800,1801,3,236,118,0,1801,1802,5,120,0,0,1802,1803,3,234,117,0,
	1803,1805,1,0,0,0,1804,1800,1,0,0,0,1805,1808,1,0,0,0,1806,1804,1,0,0,0,
	1806,1807,1,0,0,0,1807,1809,1,0,0,0,1808,1806,1,0,0,0,1809,1810,3,236,118,
	0,1810,1811,5,120,0,0,1811,1813,3,154,77,0,1812,1814,5,115,0,0,1813,1812,
	1,0,0,0,1813,1814,1,0,0,0,1814,233,1,0,0,0,1815,1816,3,154,77,0,1816,1817,
	5,115,0,0,1817,1823,1,0,0,0,1818,1820,3,160,80,0,1819,1821,5,115,0,0,1820,
	1819,1,0,0,0,1820,1821,1,0,0,0,1821,1823,1,0,0,0,1822,1815,1,0,0,0,1822,
	1818,1,0,0,0,1823,235,1,0,0,0,1824,1826,3,142,71,0,1825,1824,1,0,0,0,1826,
	1829,1,0,0,0,1827,1825,1,0,0,0,1827,1828,1,0,0,0,1828,1830,1,0,0,0,1829,
	1827,1,0,0,0,1830,1832,3,240,120,0,1831,1833,3,238,119,0,1832,1831,1,0,
	0,0,1832,1833,1,0,0,0,1833,237,1,0,0,0,1834,1835,5,12,0,0,1835,1836,3,154,
	77,0,1836,239,1,0,0,0,1837,1839,5,89,0,0,1838,1837,1,0,0,0,1838,1839,1,
	0,0,0,1839,1840,1,0,0,0,1840,1845,3,242,121,0,1841,1842,5,89,0,0,1842,1844,
	3,242,121,0,1843,1841,1,0,0,0,1844,1847,1,0,0,0,1845,1843,1,0,0,0,1845,
	1846,1,0,0,0,1846,241,1,0,0,0,1847,1845,1,0,0,0,1848,1851,3,244,122,0,1849,
	1851,3,254,127,0,1850,1848,1,0,0,0,1850,1849,1,0,0,0,1851,243,1,0,0,0,1852,
	1865,3,246,123,0,1853,1865,3,248,124,0,1854,1865,3,250,125,0,1855,1865,
	3,252,126,0,1856,1865,3,258,129,0,1857,1865,3,260,130,0,1858,1865,3,270,
	135,0,1859,1865,3,274,137,0,1860,1865,3,278,139,0,1861,1865,3,280,140,0,
	1862,1865,3,284,142,0,1863,1865,3,2,1,0,1864,1852,1,0,0,0,1864,1853,1,0,
	0,0,1864,1854,1,0,0,0,1864,1855,1,0,0,0,1864,1856,1,0,0,0,1864,1857,1,0,
	0,0,1864,1858,1,0,0,0,1864,1859,1,0,0,0,1864,1860,1,0,0,0,1864,1861,1,0,
	0,0,1864,1862,1,0,0,0,1864,1863,1,0,0,0,1865,245,1,0,0,0,1866,1883,5,30,
	0,0,1867,1883,5,9,0,0,1868,1883,5,68,0,0,1869,1883,5,71,0,0,1870,1883,5,
	69,0,0,1871,1883,5,70,0,0,1872,1883,5,72,0,0,1873,1883,5,73,0,0,1874,1876,
	5,82,0,0,1875,1874,1,0,0,0,1875,1876,1,0,0,0,1876,1877,1,0,0,0,1877,1883,
	5,74,0,0,1878,1880,5,82,0,0,1879,1878,1,0,0,0,1879,1880,1,0,0,0,1880,1881,
	1,0,0,0,1881,1883,5,79,0,0,1882,1866,1,0,0,0,1882,1867,1,0,0,0,1882,1868,
	1,0,0,0,1882,1869,1,0,0,0,1882,1870,1,0,0,0,1882,1871,1,0,0,0,1882,1872,
	1,0,0,0,1882,1873,1,0,0,0,1882,1875,1,0,0,0,1882,1879,1,0,0,0,1883,247,
	1,0,0,0,1884,1886,5,22,0,0,1885,1884,1,0,0,0,1885,1886,1,0,0,0,1886,1888,
	1,0,0,0,1887,1889,5,20,0,0,1888,1887,1,0,0,0,1888,1889,1,0,0,0,1889,1890,
	1,0,0,0,1890,1893,3,378,189,0,1891,1892,5,109,0,0,1892,1894,3,240,120,0,
	1893,1891,1,0,0,0,1893,1894,1,0,0,0,1894,249,1,0,0,0,1895,1896,5,110,0,
	0,1896,251,1,0,0,0,1897,1898,5,112,0,0,1898,253,1,0,0,0,1899,1900,3,256,
	128,0,1900,1901,5,114,0,0,1901,1902,3,256,128,0,1902,1911,1,0,0,0,1903,
	1904,3,256,128,0,1904,1905,5,112,0,0,1905,1911,1,0,0,0,1906,1907,3,256,
	128,0,1907,1908,5,113,0,0,1908,1909,3,256,128,0,1909,1911,1,0,0,0,1910,
	1899,1,0,0,0,1910,1903,1,0,0,0,1910,1906,1,0,0,0,1911,255,1,0,0,0,1912,
	1924,5,68,0,0,1913,1924,5,71,0,0,1914,1916,5,82,0,0,1915,1914,1,0,0,0,1915,
	1916,1,0,0,0,1916,1917,1,0,0,0,1917,1924,5,74,0,0,1918,1920,5,82,0,0,1919,
	1918,1,0,0,0,1919,1920,1,0,0,0,1920,1921,1,0,0,0,1921,1924,5,79,0,0,1922,
	1924,3,284,142,0,1923,1912,1,0,0,0,1923,1913,1,0,0,0,1923,1915,1,0,0,0,
	1923,1919,1,0,0,0,1923,1922,1,0,0,0,1924,257,1,0,0,0,1925,1927,7,2,0,0,
	1926,1928,5,20,0,0,1927,1926,1,0,0,0,1927,1928,1,0,0,0,1928,1929,1,0,0,
	0,1929,1930,3,244,122,0,1930,259,1,0,0,0,1931,1932,3,342,171,0,1932,1934,
	5,124,0,0,1933,1935,3,262,131,0,1934,1933,1,0,0,0,1934,1935,1,0,0,0,1935,
	1936,1,0,0,0,1936,1937,5,125,0,0,1937,261,1,0,0,0,1938,1943,3,264,132,0,
	1939,1941,5,115,0,0,1940,1942,3,268,134,0,1941,1940,1,0,0,0,1941,1942,1,
	0,0,0,1942,1944,1,0,0,0,1943,1939,1,0,0,0,1943,1944,1,0,0,0,1944,1947,1,
	0,0,0,1945,1947,3,268,134,0,1946,1938,1,0,0,0,1946,1945,1,0,0,0,1947,263,
	1,0,0,0,1948,1953,3,266,133,0,1949,1950,5,115,0,0,1950,1952,3,266,133,0,
	1951,1949,1,0,0,0,1952,1955,1,0,0,0,1953,1951,1,0,0,0,1953,1954,1,0,0,0,
	1954,265,1,0,0,0,1955,1953,1,0,0,0,1956,1958,3,142,71,0,1957,1956,1,0,0,
	0,1958,1961,1,0,0,0,1959,1957,1,0,0,0,1959,1960,1,0,0,0,1960,1977,1,0,0,
	0,1961,1959,1,0,0,0,1962,1963,3,178,89,0,1963,1964,5,117,0,0,1964,1965,
	3,240,120,0,1965,1978,1,0,0,0,1966,1967,3,378,189,0,1967,1968,5,117,0,0,
	1968,1969,3,240,120,0,1969,1978,1,0,0,0,1970,1972,5,22,0,0,1971,1970,1,
	0,0,0,1971,1972,1,0,0,0,1972,1974,1,0,0,0,1973,1975,5,20,0,0,1974,1973,
	1,0,0,0,1974,1975,1,0,0,0,1975,1976,1,0,0,0,1976,1978,3,378,189,0,1977,
	1962,1,0,0,0,1977,1966,1,0,0,0,1977,1971,1,0,0,0,1978,267,1,0,0,0,1979,
	1981,3,142,71,0,1980,1979,1,0,0,0,1981,1984,1,0,0,0,1982,1980,1,0,0,0,1982,
	1983,1,0,0,0,1983,1985,1,0,0,0,1984,1982,1,0,0,0,1985,1986,5,112,0,0,1986,
	269,1,0,0,0,1987,1988,3,342,171,0,1988,1990,5,128,0,0,1989,1991,3,272,136,
	0,1990,1989,1,0,0,0,1990,1991,1,0,0,0,1991,1992,1,0,0,0,1992,1993,5,129,
	0,0,1993,271,1,0,0,0,1994,1999,3,240,120,0,1995,1996,5,115,0,0,1996,1998,
	3,240,120,0,1997,1995,1,0,0,0,1998,2001,1,0,0,0,1999,1997,1,0,0,0,1999,
	2000,1,0,0,0,2000,2003,1,0,0,0,2001,1999,1,0,0,0,2002,2004,5,115,0,0,2003,
	2002,1,0,0,0,2003,2004,1,0,0,0,2004,273,1,0,0,0,2005,2007,5,128,0,0,2006,
	2008,3,276,138,0,2007,2006,1,0,0,0,2007,2008,1,0,0,0,2008,2009,1,0,0,0,
	2009,2010,5,129,0,0,2010,275,1,0,0,0,2011,2012,3,240,120,0,2012,2013,5,
	115,0,0,2013,2026,1,0,0,0,2014,2026,3,252,126,0,2015,2018,3,240,120,0,2016,
	2017,5,115,0,0,2017,2019,3,240,120,0,2018,2016,1,0,0,0,2019,2020,1,0,0,
	0,2020,2018,1,0,0,0,2020,2021,1,0,0,0,2021,2023,1,0,0,0,2022,2024,5,115,
	0,0,2023,2022,1,0,0,0,2023,2024,1,0,0,0,2024,2026,1,0,0,0,2025,2011,1,0,
	0,0,2025,2014,1,0,0,0,2025,2015,1,0,0,0,2026,277,1,0,0,0,2027,2028,5,128,
	0,0,2028,2029,3,240,120,0,2029,2030,5,129,0,0,2030,279,1,0,0,0,2031,2033,
	5,126,0,0,2032,2034,3,282,141,0,2033,2032,1,0,0,0,2033,2034,1,0,0,0,2034,
	2035,1,0,0,0,2035,2036,5,127,0,0,2036,281,1,0,0,0,2037,2042,3,240,120,0,
	2038,2039,5,115,0,0,2039,2041,3,240,120,0,2040,2038,1,0,0,0,2041,2044,1,
	0,0,0,2042,2040,1,0,0,0,2042,2043,1,0,0,0,2043,2046,1,0,0,0,2044,2042,1,
	0,0,0,2045,2047,5,115,0,0,2046,2045,1,0,0,0,2046,2047,1,0,0,0,2047,283,
	1,0,0,0,2048,2051,3,342,171,0,2049,2051,3,362,181,0,2050,2048,1,0,0,0,2050,
	2049,1,0,0,0,2051,285,1,0,0,0,2052,2056,3,288,144,0,2053,2056,3,322,161,
	0,2054,2056,3,318,159,0,2055,2052,1,0,0,0,2055,2053,1,0,0,0,2055,2054,1,
	0,0,0,2056,287,1,0,0,0,2057,2072,3,290,145,0,2058,2072,3,324,162,0,2059,
	2072,3,320,160,0,2060,2072,3,368,184,0,2061,2072,3,294,147,0,2062,2072,
	3,292,146,0,2063,2072,3,302,151,0,2064,2072,3,300,150,0,2065,2072,3,296,
	148,0,2066,2072,3,298,149,0,2067,2072,3,326,163,0,2068,2072,3,366,183,0,
	2069,2072,3,304,152,0,2070,2072,3,2,1,0,2071,2057,1,0,0,0,2071,2058,1,0,
	0,0,2071,2059,1,0,0,0,2071,2060,1,0,0,0,2071,2061,1,0,0,0,2071,2062,1,0,
	0,0,2071,2063,1,0,0,0,2071,2064,1,0,0,0,2071,2065,1,0,0,0,2071,2066,1,0,
	0,0,2071,2067,1,0,0,0,2071,2068,1,0,0,0,2071,2069,1,0,0,0,2071,2070,1,0,
	0,0,2072,289,1,0,0,0,2073,2074,5,128,0,0,2074,2075,3,286,143,0,2075,2076,
	5,129,0,0,2076,291,1,0,0,0,2077,2078,5,87,0,0,2078,293,1,0,0,0,2079,2090,
	5,128,0,0,2080,2081,3,286,143,0,2081,2082,5,115,0,0,2082,2084,1,0,0,0,2083,
	2080,1,0,0,0,2084,2085,1,0,0,0,2085,2083,1,0,0,0,2085,2086,1,0,0,0,2086,
	2088,1,0,0,0,2087,2089,3,286,143,0,2088,2087,1,0,0,0,2088,2089,1,0,0,0,
	2089,2091,1,0,0,0,2090,2083,1,0,0,0,2090,2091,1,0,0,0,2091,2092,1,0,0,0,
	2092,2093,5,129,0,0,2093,295,1,0,0,0,2094,2095,5,126,0,0,2095,2096,3,286,
	143,0,2096,2097,5,116,0,0,2097,2098,3,154,77,0,2098,2099,5,127,0,0,2099,
	297,1,0,0,0,2100,2101,5,126,0,0,2101,2102,3,286,143,0,2102,2103,5,127,0,
	0,2103,299,1,0,0,0,2104,2106,7,2,0,0,2105,2107,3,336,168,0,2106,2105,1,
	0,0,0,2106,2107,1,0,0,0,2107,2109,1,0,0,0,2108,2110,5,20,0,0,2109,2108,
	1,0,0,0,2109,2110,1,0,0,0,2110,2111,1,0,0,0,2111,2112,3,288,144,0,2112,
	301,1,0,0,0,2113,2114,5,83,0,0,2114,2115,7,9,0,0,2115,2116,3,288,144,0,
	2116,303,1,0,0,0,2117,2119,3,136,68,0,2118,2117,1,0,0,0,2118,2119,1,0,0,
	0,2119,2120,1,0,0,0,2120,2121,3,306,153,0,2121,2122,5,10,0,0,2122,2124,
	5,128,0,0,2123,2125,3,310,155,0,2124,2123,1,0,0,0,2124,2125,1,0,0,0,2125,
	2126,1,0,0,0,2126,2128,5,129,0,0,2127,2129,3,308,154,0,2128,2127,1,0,0,
	0,2128,2129,1,0,0,0,2129,305,1,0,0,0,2130,2132,5,32,0,0,2131,2130,1,0,0,
	0,2131,2132,1,0,0,0,2132,2137,1,0,0,0,2133,2135,5,8,0,0,2134,2136,3,56,
	28,0,2135,2134,1,0,0,0,2135,2136,1,0,0,0,2136,2138,1,0,0,0,2137,2133,1,
	0,0,0,2137,2138,1,0,0,0,2138,307,1,0,0,0,2139,2140,5,119,0,0,2140,2141,
	3,288,144,0,2141,309,1,0,0,0,2142,2145,3,312,156,0,2143,2145,3,316,158,
	0,2144,2142,1,0,0,0,2144,2143,1,0,0,0,2145,311,1,0,0,0,2146,2151,3,314,
	157,0,2147,2148,5,115,0,0,2148,2150,3,314,157,0,2149,2147,1,0,0,0,2150,
	2153,1,0,0,0,2151,2149,1,0,0,0,2151,2152,1,0,0,0,2152,2155,1,0,0,0,2153,
	2151,1,0,0,0,2154,2156,5,115,0,0,2155,2154,1,0,0,0,2155,2156,1,0,0,0,2156,
	313,1,0,0,0,2157,2159,3,142,71,0,2158,2157,1,0,0,0,2159,2162,1,0,0,0,2160,
	2158,1,0,0,0,2160,2161,1,0,0,0,2161,2168,1,0,0,0,2162,2160,1,0,0,0,2163,
	2166,3,378,189,0,2164,2166,5,110,0,0,2165,2163,1,0,0,0,2165,2164,1,0,0,
	0,2166,2167,1,0,0,0,2167,2169,5,117,0,0,2168,2165,1,0,0,0,2168,2169,1,0,
	0,0,2169,2170,1,0,0,0,2170,2171,3,286,143,0,2171,315,1,0,0,0,2172,2173,
	3,314,157,0,2173,2174,5,115,0,0,2174,2176,1,0,0,0,2175,2172,1,0,0,0,2176,
	2179,1,0,0,0,2177,2175,1,0,0,0,2177,2178,1,0,0,0,2178,2180,1,0,0,0,2179,
	2177,1,0,0,0,2180,2181,3,314,157,0,2181,2185,5,115,0,0,2182,2184,3,142,
	71,0,2183,2182,1,0,0,0,2184,2187,1,0,0,0,2185,2183,1,0,0,0,2185,2186,1,
	0,0,0,2186,2188,1,0,0,0,2187,2185,1,0,0,0,2188,2189,5,113,0,0,2189,317,
	1,0,0,0,2190,2192,5,38,0,0,2191,2190,1,0,0,0,2191,2192,1,0,0,0,2192,2193,
	1,0,0,0,2193,2194,3,328,164,0,2194,319,1,0,0,0,2195,2197,5,38,0,0,2196,
	2195,1,0,0,0,2196,2197,1,0,0,0,2197,2198,1,0,0,0,2198,2199,3,332,166,0,
	2199,321,1,0,0,0,2200,2201,5,13,0,0,2201,2202,3,328,164,0,2202,323,1,0,
	0,0,2203,2204,5,13,0,0,2204,2205,3,332,166,0,2205,325,1,0,0,0,2206,2207,
	5,110,0,0,2207,327,1,0,0,0,2208,2213,3,330,165,0,2209,2210,5,81,0,0,2210,
	2212,3,330,165,0,2211,2209,1,0,0,0,2212,2215,1,0,0,0,2213,2211,1,0,0,0,
	2213,2214,1,0,0,0,2214,2217,1,0,0,0,2215,2213,1,0,0,0,2216,2218,5,81,0,
	0,2217,2216,1,0,0,0,2217,2218,1,0,0,0,2218,329,1,0,0,0,2219,2222,3,336,
	168,0,2220,2222,3,332,166,0,2221,2219,1,0,0,0,2221,2220,1,0,0,0,2222,331,
	1,0,0,0,2223,2225,5,123,0,0,2224,2223,1,0,0,0,2224,2225,1,0,0,0,2225,2227,
	1,0,0,0,2226,2228,3,136,68,0,2227,2226,1,0,0,0,2227,2228,1,0,0,0,2228,2229,
	1,0,0,0,2229,2241,3,368,184,0,2230,2232,5,128,0,0,2231,2233,5,123,0,0,2232,
	2231,1,0,0,0,2232,2233,1,0,0,0,2233,2235,1,0,0,0,2234,2236,3,136,68,0,2235,
	2234,1,0,0,0,2235,2236,1,0,0,0,2236,2237,1,0,0,0,2237,2238,3,368,184,0,
	2238,2239,5,129,0,0,2239,2241,1,0,0,0,2240,2224,1,0,0,0,2240,2230,1,0,0,
	0,2241,333,1,0,0,0,2242,2243,3,336,168,0,2243,2244,5,81,0,0,2244,2246,1,
	0,0,0,2245,2242,1,0,0,0,2246,2249,1,0,0,0,2247,2245,1,0,0,0,2247,2248,1,
	0,0,0,2248,2251,1,0,0,0,2249,2247,1,0,0,0,2250,2252,3,336,168,0,2251,2250,
	1,0,0,0,2251,2252,1,0,0,0,2252,335,1,0,0,0,2253,2254,7,10,0,0,2254,337,
	1,0,0,0,2255,2257,5,118,0,0,2256,2255,1,0,0,0,2256,2257,1,0,0,0,2257,2258,
	1,0,0,0,2258,2263,3,340,170,0,2259,2260,5,118,0,0,2260,2262,3,340,170,0,
	2261,2259,1,0,0,0,2262,2265,1,0,0,0,2263,2261,1,0,0,0,2263,2264,1,0,0,0,
	2264,339,1,0,0,0,2265,2263,1,0,0,0,2266,2272,3,378,189,0,2267,2272,5,28,
	0,0,2268,2272,5,24,0,0,2269,2272,5,5,0,0,2270,2272,5,56,0,0,2271,2266,1,
	0,0,0,2271,2267,1,0,0,0,2271,2268,1,0,0,0,2271,2269,1,0,0,0,2271,2270,1,
	0,0,0,2272,341,1,0,0,0,2273,2275,5,118,0,0,2274,2273,1,0,0,0,2274,2275,
	1,0,0,0,2275,2276,1,0,0,0,2276,2281,3,344,172,0,2277,2278,5,118,0,0,2278,
	2280,3,344,172,0,2279,2277,1,0,0,0,2280,2283,1,0,0,0,2281,2279,1,0,0,0,
	2281,2282,1,0,0,0,2282,343,1,0,0,0,2283,2281,1,0,0,0,2284,2287,3,346,173,
	0,2285,2286,5,118,0,0,2286,2288,3,348,174,0,2287,2285,1,0,0,0,2287,2288,
	1,0,0,0,2288,345,1,0,0,0,2289,2296,3,378,189,0,2290,2296,5,28,0,0,2291,
	2296,5,24,0,0,2292,2296,5,25,0,0,2293,2296,5,5,0,0,2294,2296,5,56,0,0,2295,
	2289,1,0,0,0,2295,2290,1,0,0,0,2295,2291,1,0,0,0,2295,2292,1,0,0,0,2295,
	2293,1,0,0,0,2295,2294,1,0,0,0,2296,347,1,0,0,0,2297,2298,5,106,0,0,2298,
	2341,5,105,0,0,2299,2300,5,106,0,0,2300,2303,3,354,177,0,2301,2302,5,115,
	0,0,2302,2304,3,356,178,0,2303,2301,1,0,0,0,2303,2304,1,0,0,0,2304,2307,
	1,0,0,0,2305,2306,5,115,0,0,2306,2308,3,358,179,0,2307,2305,1,0,0,0,2307,
	2308,1,0,0,0,2308,2310,1,0,0,0,2309,2311,5,115,0,0,2310,2309,1,0,0,0,2310,
	2311,1,0,0,0,2311,2312,1,0,0,0,2312,2313,5,105,0,0,2313,2341,1,0,0,0,2314,
	2315,5,106,0,0,2315,2318,3,356,178,0,2316,2317,5,115,0,0,2317,2319,3,358,
	179,0,2318,2316,1,0,0,0,2318,2319,1,0,0,0,2319,2321,1,0,0,0,2320,2322,5,
	115,0,0,2321,2320,1,0,0,0,2321,2322,1,0,0,0,2322,2323,1,0,0,0,2323,2324,
	5,105,0,0,2324,2341,1,0,0,0,2325,2331,5,106,0,0,2326,2327,3,350,175,0,2327,
	2328,5,115,0,0,2328,2330,1,0,0,0,2329,2326,1,0,0,0,2330,2333,1,0,0,0,2331,
	2329,1,0,0,0,2331,2332,1,0,0,0,2332,2334,1,0,0,0,2333,2331,1,0,0,0,2334,
	2336,3,350,175,0,2335,2337,5,115,0,0,2336,2335,1,0,0,0,2336,2337,1,0,0,
	0,2337,2338,1,0,0,0,2338,2339,5,105,0,0,2339,2341,1,0,0,0,2340,2297,1,0,
	0,0,2340,2299,1,0,0,0,2340,2314,1,0,0,0,2340,2325,1,0,0,0,2341,349,1,0,
	0,0,2342,2347,3,336,168,0,2343,2347,3,286,143,0,2344,2347,3,352,176,0,2345,
	2347,3,360,180,0,2346,2342,1,0,0,0,2346,2343,1,0,0,0,2346,2344,1,0,0,0,
	2346,2345,1,0,0,0,2347,351,1,0,0,0,2348,2355,3,166,83,0,2349,2351,5,82,
	0,0,2350,2349,1,0,0,0,2350,2351,1,0,0,0,2351,2352,1,0,0,0,2352,2355,3,162,
	81,0,2353,2355,3,340,170,0,2354,2348,1,0,0,0,2354,2350,1,0,0,0,2354,2353,
	1,0,0,0,2355,353,1,0,0,0,2356,2361,3,336,168,0,2357,2358,5,115,0,0,2358,
	2360,3,336,168,0,2359,2357,1,0,0,0,2360,2363,1,0,0,0,2361,2359,1,0,0,0,
	2361,2362,1,0,0,0,2362,355,1,0,0,0,2363,2361,1,0,0,0,2364,2369,3,286,143,
	0,2365,2366,5,115,0,0,2366,2368,3,286,143,0,2367,2365,1,0,0,0,2368,2371,
	1,0,0,0,2369,2367,1,0,0,0,2369,2370,1,0,0,0,2370,357,1,0,0,0,2371,2369,
	1,0,0,0,2372,2377,3,360,180,0,2373,2374,5,115,0,0,2374,2376,3,360,180,0,
	2375,2373,1,0,0,0,2376,2379,1,0,0,0,2377,2375,1,0,0,0,2377,2378,1,0,0,0,
	2378,359,1,0,0,0,2379,2377,1,0,0,0,2380,2381,3,378,189,0,2381,2382,5,102,
	0,0,2382,2383,3,286,143,0,2383,361,1,0,0,0,2384,2387,3,364,182,0,2385,2386,
	5,118,0,0,2386,2388,3,344,172,0,2387,2385,1,0,0,0,2388,2389,1,0,0,0,2389,
	2387,1,0,0,0,2389,2390,1,0,0,0,2390,363,1,0,0,0,2391,2392,5,106,0,0,2392,
	2395,3,286,143,0,2393,2394,5,1,0,0,2394,2396,3,368,184,0,2395,2393,1,0,
	0,0,2395,2396,1,0,0,0,2396,2397,1,0,0,0,2397,2398,5,105,0,0,2398,365,1,
	0,0,0,2399,2402,3,364,182,0,2400,2401,5,118,0,0,2401,2403,3,370,185,0,2402,
	2400,1,0,0,0,2403,2404,1,0,0,0,2404,2402,1,0,0,0,2404,2405,1,0,0,0,2405,
	367,1,0,0,0,2406,2408,5,118,0,0,2407,2406,1,0,0,0,2407,2408,1,0,0,0,2408,
	2409,1,0,0,0,2409,2414,3,370,185,0,2410,2411,5,118,0,0,2411,2413,3,370,
	185,0,2412,2410,1,0,0,0,2413,2416,1,0,0,0,2414,2412,1,0,0,0,2414,2415,1,
	0,0,0,2415,369,1,0,0,0,2416,2414,1,0,0,0,2417,2419,3,346,173,0,2418,2420,
	5,118,0,0,2419,2418,1,0,0,0,2419,2420,1,0,0,0,2420,2423,1,0,0,0,2421,2424,
	3,348,174,0,2422,2424,3,372,186,0,2423,2421,1,0,0,0,2423,2422,1,0,0,0,2423,
	2424,1,0,0,0,2424,371,1,0,0,0,2425,2427,5,128,0,0,2426,2428,3,374,187,0,
	2427,2426,1,0,0,0,2427,2428,1,0,0,0,2428,2429,1,0,0,0,2429,2432,5,129,0,
	0,2430,2431,5,119,0,0,2431,2433,3,286,143,0,2432,2430,1,0,0,0,2432,2433,
	1,0,0,0,2433,373,1,0,0,0,2434,2439,3,286,143,0,2435,2436,5,115,0,0,2436,
	2438,3,286,143,0,2437,2435,1,0,0,0,2438,2441,1,0,0,0,2439,2437,1,0,0,0,
	2439,2440,1,0,0,0,2440,2443,1,0,0,0,2441,2439,1,0,0,0,2442,2444,5,115,0,
	0,2443,2442,1,0,0,0,2443,2444,1,0,0,0,2444,375,1,0,0,0,2445,2455,5,21,0,
	0,2446,2452,5,128,0,0,2447,2453,5,5,0,0,2448,2453,5,24,0,0,2449,2453,5,
	28,0,0,2450,2451,5,14,0,0,2451,2453,3,338,169,0,2452,2447,1,0,0,0,2452,
	2448,1,0,0,0,2452,2449,1,0,0,0,2452,2450,1,0,0,0,2453,2454,1,0,0,0,2454,
	2456,5,129,0,0,2455,2446,1,0,0,0,2455,2456,1,0,0,0,2456,377,1,0,0,0,2457,
	2458,7,11,0,0,2458,379,1,0,0,0,2459,2460,7,12,0,0,2460,381,1,0,0,0,2461,
	2468,3,380,190,0,2462,2468,3,378,189,0,2463,2468,5,54,0,0,2464,2468,5,55,
	0,0,2465,2468,5,56,0,0,2466,2468,5,80,0,0,2467,2461,1,0,0,0,2467,2462,1,
	0,0,0,2467,2463,1,0,0,0,2467,2464,1,0,0,0,2467,2465,1,0,0,0,2467,2466,1,
	0,0,0,2468,383,1,0,0,0,2469,2470,3,162,81,0,2470,385,1,0,0,0,2471,2472,
	7,13,0,0,2472,387,1,0,0,0,2473,2474,5,106,0,0,2474,2475,4,194,21,0,2475,
	2476,5,106,0,0,2476,389,1,0,0,0,2477,2478,5,105,0,0,2478,2479,4,195,22,
	0,2479,2480,5,105,0,0,2480,391,1,0,0,0,346,395,401,414,422,430,434,439,
	442,449,457,469,481,486,507,514,518,528,536,544,548,553,559,568,572,576,
	582,590,599,604,607,622,626,629,638,644,648,654,660,665,672,675,684,688,
	690,693,699,701,703,709,713,717,720,724,727,730,733,737,739,745,750,757,
	761,763,768,773,777,779,782,787,796,802,808,816,819,823,829,834,837,841,
	845,850,854,858,867,871,876,880,891,895,900,904,911,914,918,927,931,936,
	940,946,950,956,966,969,978,984,990,997,1002,1007,1011,1013,1016,1022,1028,
	1035,1039,1043,1049,1055,1061,1065,1068,1074,1080,1086,1092,1096,1102,1108,
	1116,1121,1125,1127,1135,1140,1142,1149,1155,1158,1163,1166,1171,1173,1177,
	1190,1194,1198,1205,1210,1218,1223,1228,1230,1245,1250,1257,1262,1269,1275,
	1277,1286,1288,1294,1302,1311,1317,1320,1324,1327,1331,1337,1347,1351,1358,
	1362,1370,1381,1419,1435,1451,1453,1455,1465,1479,1485,1491,1495,1502,1505,
	1508,1512,1524,1528,1534,1541,1544,1551,1558,1563,1572,1578,1580,1585,1591,
	1596,1606,1614,1618,1620,1629,1634,1643,1647,1652,1657,1666,1670,1672,1683,
	1687,1690,1695,1698,1705,1712,1716,1721,1727,1730,1736,1768,1770,1782,1784,
	1792,1796,1806,1813,1820,1822,1827,1832,1838,1845,1850,1864,1875,1879,1882,
	1885,1888,1893,1910,1915,1919,1923,1927,1934,1941,1943,1946,1953,1959,1971,
	1974,1977,1982,1990,1999,2003,2007,2020,2023,2025,2033,2042,2046,2050,2055,
	2071,2085,2088,2090,2106,2109,2118,2124,2128,2131,2135,2137,2144,2151,2155,
	2160,2165,2168,2177,2185,2191,2196,2213,2217,2221,2224,2227,2232,2235,2240,
	2247,2251,2256,2263,2271,2274,2281,2287,2295,2303,2307,2310,2318,2321,2331,
	2336,2340,2346,2350,2354,2361,2369,2377,2389,2395,2404,2407,2414,2419,2423,
	2427,2432,2439,2443,2452,2455,2467];

	private static __ATN: ATN;
	public static get _ATN(): ATN {
		if (!RustParser.__ATN) {
			RustParser.__ATN = new ATNDeserializer().deserialize(RustParser._serializedATN);
		}

		return RustParser.__ATN;
	}


	static DecisionsToDFA = RustParser._ATN.decisionToState.map( (ds: DecisionState, index: number) => new DFA(ds, index) );

}

export class CrateContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public EOF(): TerminalNode {
		return this.getToken(RustParser.EOF, 0);
	}
	public innerAttribute_list(): InnerAttributeContext[] {
		return this.getTypedRuleContexts(InnerAttributeContext) as InnerAttributeContext[];
	}
	public innerAttribute(i: number): InnerAttributeContext {
		return this.getTypedRuleContext(InnerAttributeContext, i) as InnerAttributeContext;
	}
	public item_list(): ItemContext[] {
		return this.getTypedRuleContexts(ItemContext) as ItemContext[];
	}
	public item(i: number): ItemContext {
		return this.getTypedRuleContext(ItemContext, i) as ItemContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_crate;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitCrate) {
			return visitor.visitCrate(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroInvocationContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public simplePath(): SimplePathContext {
		return this.getTypedRuleContext(SimplePathContext, 0) as SimplePathContext;
	}
	public NOT(): TerminalNode {
		return this.getToken(RustParser.NOT, 0);
	}
	public delimTokenTree(): DelimTokenTreeContext {
		return this.getTypedRuleContext(DelimTokenTreeContext, 0) as DelimTokenTreeContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroInvocation;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroInvocation) {
			return visitor.visitMacroInvocation(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class DelimTokenTreeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public tokenTree_list(): TokenTreeContext[] {
		return this.getTypedRuleContexts(TokenTreeContext) as TokenTreeContext[];
	}
	public tokenTree(i: number): TokenTreeContext {
		return this.getTypedRuleContext(TokenTreeContext, i) as TokenTreeContext;
	}
	public LSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.LSQUAREBRACKET, 0);
	}
	public RSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.RSQUAREBRACKET, 0);
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_delimTokenTree;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitDelimTokenTree) {
			return visitor.visitDelimTokenTree(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TokenTreeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public tokenTreeToken_list(): TokenTreeTokenContext[] {
		return this.getTypedRuleContexts(TokenTreeTokenContext) as TokenTreeTokenContext[];
	}
	public tokenTreeToken(i: number): TokenTreeTokenContext {
		return this.getTypedRuleContext(TokenTreeTokenContext, i) as TokenTreeTokenContext;
	}
	public delimTokenTree(): DelimTokenTreeContext {
		return this.getTypedRuleContext(DelimTokenTreeContext, 0) as DelimTokenTreeContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_tokenTree;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTokenTree) {
			return visitor.visitTokenTree(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TokenTreeTokenContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public macroIdentifierLikeToken(): MacroIdentifierLikeTokenContext {
		return this.getTypedRuleContext(MacroIdentifierLikeTokenContext, 0) as MacroIdentifierLikeTokenContext;
	}
	public macroLiteralToken(): MacroLiteralTokenContext {
		return this.getTypedRuleContext(MacroLiteralTokenContext, 0) as MacroLiteralTokenContext;
	}
	public macroPunctuationToken(): MacroPunctuationTokenContext {
		return this.getTypedRuleContext(MacroPunctuationTokenContext, 0) as MacroPunctuationTokenContext;
	}
	public macroRepOp(): MacroRepOpContext {
		return this.getTypedRuleContext(MacroRepOpContext, 0) as MacroRepOpContext;
	}
	public DOLLAR(): TerminalNode {
		return this.getToken(RustParser.DOLLAR, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_tokenTreeToken;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTokenTreeToken) {
			return visitor.visitTokenTreeToken(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroInvocationSemiContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public simplePath(): SimplePathContext {
		return this.getTypedRuleContext(SimplePathContext, 0) as SimplePathContext;
	}
	public NOT(): TerminalNode {
		return this.getToken(RustParser.NOT, 0);
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public tokenTree_list(): TokenTreeContext[] {
		return this.getTypedRuleContexts(TokenTreeContext) as TokenTreeContext[];
	}
	public tokenTree(i: number): TokenTreeContext {
		return this.getTypedRuleContext(TokenTreeContext, i) as TokenTreeContext;
	}
	public LSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.LSQUAREBRACKET, 0);
	}
	public RSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.RSQUAREBRACKET, 0);
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroInvocationSemi;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroInvocationSemi) {
			return visitor.visitMacroInvocationSemi(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroRulesDefinitionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_MACRORULES(): TerminalNode {
		return this.getToken(RustParser.KW_MACRORULES, 0);
	}
	public NOT(): TerminalNode {
		return this.getToken(RustParser.NOT, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public macroRulesDef(): MacroRulesDefContext {
		return this.getTypedRuleContext(MacroRulesDefContext, 0) as MacroRulesDefContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroRulesDefinition;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroRulesDefinition) {
			return visitor.visitMacroRulesDefinition(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroRulesDefContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public macroRules(): MacroRulesContext {
		return this.getTypedRuleContext(MacroRulesContext, 0) as MacroRulesContext;
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public LSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.LSQUAREBRACKET, 0);
	}
	public RSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.RSQUAREBRACKET, 0);
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroRulesDef;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroRulesDef) {
			return visitor.visitMacroRulesDef(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroRulesContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public macroRule_list(): MacroRuleContext[] {
		return this.getTypedRuleContexts(MacroRuleContext) as MacroRuleContext[];
	}
	public macroRule(i: number): MacroRuleContext {
		return this.getTypedRuleContext(MacroRuleContext, i) as MacroRuleContext;
	}
	public SEMI_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.SEMI);
	}
	public SEMI(i: number): TerminalNode {
		return this.getToken(RustParser.SEMI, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroRules;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroRules) {
			return visitor.visitMacroRules(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroRuleContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public macroMatcher(): MacroMatcherContext {
		return this.getTypedRuleContext(MacroMatcherContext, 0) as MacroMatcherContext;
	}
	public FATARROW(): TerminalNode {
		return this.getToken(RustParser.FATARROW, 0);
	}
	public macroTranscriber(): MacroTranscriberContext {
		return this.getTypedRuleContext(MacroTranscriberContext, 0) as MacroTranscriberContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroRule;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroRule) {
			return visitor.visitMacroRule(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroMatcherContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public macroMatch_list(): MacroMatchContext[] {
		return this.getTypedRuleContexts(MacroMatchContext) as MacroMatchContext[];
	}
	public macroMatch(i: number): MacroMatchContext {
		return this.getTypedRuleContext(MacroMatchContext, i) as MacroMatchContext;
	}
	public LSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.LSQUAREBRACKET, 0);
	}
	public RSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.RSQUAREBRACKET, 0);
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroMatcher;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroMatcher) {
			return visitor.visitMacroMatcher(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroMatchContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public macroMatchToken_list(): MacroMatchTokenContext[] {
		return this.getTypedRuleContexts(MacroMatchTokenContext) as MacroMatchTokenContext[];
	}
	public macroMatchToken(i: number): MacroMatchTokenContext {
		return this.getTypedRuleContext(MacroMatchTokenContext, i) as MacroMatchTokenContext;
	}
	public macroMatcher(): MacroMatcherContext {
		return this.getTypedRuleContext(MacroMatcherContext, 0) as MacroMatcherContext;
	}
	public DOLLAR(): TerminalNode {
		return this.getToken(RustParser.DOLLAR, 0);
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public macroFragSpec(): MacroFragSpecContext {
		return this.getTypedRuleContext(MacroFragSpecContext, 0) as MacroFragSpecContext;
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public KW_SELFVALUE(): TerminalNode {
		return this.getToken(RustParser.KW_SELFVALUE, 0);
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public macroRepOp(): MacroRepOpContext {
		return this.getTypedRuleContext(MacroRepOpContext, 0) as MacroRepOpContext;
	}
	public macroMatch_list(): MacroMatchContext[] {
		return this.getTypedRuleContexts(MacroMatchContext) as MacroMatchContext[];
	}
	public macroMatch(i: number): MacroMatchContext {
		return this.getTypedRuleContext(MacroMatchContext, i) as MacroMatchContext;
	}
	public macroRepSep(): MacroRepSepContext {
		return this.getTypedRuleContext(MacroRepSepContext, 0) as MacroRepSepContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroMatch;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroMatch) {
			return visitor.visitMacroMatch(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroMatchTokenContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public macroIdentifierLikeToken(): MacroIdentifierLikeTokenContext {
		return this.getTypedRuleContext(MacroIdentifierLikeTokenContext, 0) as MacroIdentifierLikeTokenContext;
	}
	public macroLiteralToken(): MacroLiteralTokenContext {
		return this.getTypedRuleContext(MacroLiteralTokenContext, 0) as MacroLiteralTokenContext;
	}
	public macroPunctuationToken(): MacroPunctuationTokenContext {
		return this.getTypedRuleContext(MacroPunctuationTokenContext, 0) as MacroPunctuationTokenContext;
	}
	public macroRepOp(): MacroRepOpContext {
		return this.getTypedRuleContext(MacroRepOpContext, 0) as MacroRepOpContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroMatchToken;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroMatchToken) {
			return visitor.visitMacroMatchToken(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroFragSpecContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroFragSpec;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroFragSpec) {
			return visitor.visitMacroFragSpec(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroRepSepContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public macroIdentifierLikeToken(): MacroIdentifierLikeTokenContext {
		return this.getTypedRuleContext(MacroIdentifierLikeTokenContext, 0) as MacroIdentifierLikeTokenContext;
	}
	public macroLiteralToken(): MacroLiteralTokenContext {
		return this.getTypedRuleContext(MacroLiteralTokenContext, 0) as MacroLiteralTokenContext;
	}
	public macroPunctuationToken(): MacroPunctuationTokenContext {
		return this.getTypedRuleContext(MacroPunctuationTokenContext, 0) as MacroPunctuationTokenContext;
	}
	public DOLLAR(): TerminalNode {
		return this.getToken(RustParser.DOLLAR, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroRepSep;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroRepSep) {
			return visitor.visitMacroRepSep(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroRepOpContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public STAR(): TerminalNode {
		return this.getToken(RustParser.STAR, 0);
	}
	public PLUS(): TerminalNode {
		return this.getToken(RustParser.PLUS, 0);
	}
	public QUESTION(): TerminalNode {
		return this.getToken(RustParser.QUESTION, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroRepOp;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroRepOp) {
			return visitor.visitMacroRepOp(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroTranscriberContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public delimTokenTree(): DelimTokenTreeContext {
		return this.getTypedRuleContext(DelimTokenTreeContext, 0) as DelimTokenTreeContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroTranscriber;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroTranscriber) {
			return visitor.visitMacroTranscriber(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ItemContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public visItem(): VisItemContext {
		return this.getTypedRuleContext(VisItemContext, 0) as VisItemContext;
	}
	public macroItem(): MacroItemContext {
		return this.getTypedRuleContext(MacroItemContext, 0) as MacroItemContext;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_item;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitItem) {
			return visitor.visitItem(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class VisItemContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public module_(): ModuleContext {
		return this.getTypedRuleContext(ModuleContext, 0) as ModuleContext;
	}
	public externCrate(): ExternCrateContext {
		return this.getTypedRuleContext(ExternCrateContext, 0) as ExternCrateContext;
	}
	public useDeclaration(): UseDeclarationContext {
		return this.getTypedRuleContext(UseDeclarationContext, 0) as UseDeclarationContext;
	}
	public function_(): Function_Context {
		return this.getTypedRuleContext(Function_Context, 0) as Function_Context;
	}
	public typeAlias(): TypeAliasContext {
		return this.getTypedRuleContext(TypeAliasContext, 0) as TypeAliasContext;
	}
	public struct_(): Struct_Context {
		return this.getTypedRuleContext(Struct_Context, 0) as Struct_Context;
	}
	public enumeration(): EnumerationContext {
		return this.getTypedRuleContext(EnumerationContext, 0) as EnumerationContext;
	}
	public union_(): Union_Context {
		return this.getTypedRuleContext(Union_Context, 0) as Union_Context;
	}
	public constantItem(): ConstantItemContext {
		return this.getTypedRuleContext(ConstantItemContext, 0) as ConstantItemContext;
	}
	public staticItem(): StaticItemContext {
		return this.getTypedRuleContext(StaticItemContext, 0) as StaticItemContext;
	}
	public trait_(): Trait_Context {
		return this.getTypedRuleContext(Trait_Context, 0) as Trait_Context;
	}
	public implementation(): ImplementationContext {
		return this.getTypedRuleContext(ImplementationContext, 0) as ImplementationContext;
	}
	public externBlock(): ExternBlockContext {
		return this.getTypedRuleContext(ExternBlockContext, 0) as ExternBlockContext;
	}
	public visibility(): VisibilityContext {
		return this.getTypedRuleContext(VisibilityContext, 0) as VisibilityContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_visItem;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitVisItem) {
			return visitor.visitVisItem(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroItemContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public macroInvocationSemi(): MacroInvocationSemiContext {
		return this.getTypedRuleContext(MacroInvocationSemiContext, 0) as MacroInvocationSemiContext;
	}
	public macroRulesDefinition(): MacroRulesDefinitionContext {
		return this.getTypedRuleContext(MacroRulesDefinitionContext, 0) as MacroRulesDefinitionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroItem;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroItem) {
			return visitor.visitMacroItem(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ModuleContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_MOD(): TerminalNode {
		return this.getToken(RustParser.KW_MOD, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public KW_UNSAFE(): TerminalNode {
		return this.getToken(RustParser.KW_UNSAFE, 0);
	}
	public innerAttribute_list(): InnerAttributeContext[] {
		return this.getTypedRuleContexts(InnerAttributeContext) as InnerAttributeContext[];
	}
	public innerAttribute(i: number): InnerAttributeContext {
		return this.getTypedRuleContext(InnerAttributeContext, i) as InnerAttributeContext;
	}
	public item_list(): ItemContext[] {
		return this.getTypedRuleContexts(ItemContext) as ItemContext[];
	}
	public item(i: number): ItemContext {
		return this.getTypedRuleContext(ItemContext, i) as ItemContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_module;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitModule) {
			return visitor.visitModule(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ExternCrateContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_EXTERN(): TerminalNode {
		return this.getToken(RustParser.KW_EXTERN, 0);
	}
	public KW_CRATE(): TerminalNode {
		return this.getToken(RustParser.KW_CRATE, 0);
	}
	public crateRef(): CrateRefContext {
		return this.getTypedRuleContext(CrateRefContext, 0) as CrateRefContext;
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public asClause(): AsClauseContext {
		return this.getTypedRuleContext(AsClauseContext, 0) as AsClauseContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_externCrate;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitExternCrate) {
			return visitor.visitExternCrate(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class CrateRefContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public KW_SELFVALUE(): TerminalNode {
		return this.getToken(RustParser.KW_SELFVALUE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_crateRef;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitCrateRef) {
			return visitor.visitCrateRef(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class AsClauseContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_AS(): TerminalNode {
		return this.getToken(RustParser.KW_AS, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public UNDERSCORE(): TerminalNode {
		return this.getToken(RustParser.UNDERSCORE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_asClause;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitAsClause) {
			return visitor.visitAsClause(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class UseDeclarationContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_USE(): TerminalNode {
		return this.getToken(RustParser.KW_USE, 0);
	}
	public useTree(): UseTreeContext {
		return this.getTypedRuleContext(UseTreeContext, 0) as UseTreeContext;
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_useDeclaration;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitUseDeclaration) {
			return visitor.visitUseDeclaration(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class UseTreeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public STAR(): TerminalNode {
		return this.getToken(RustParser.STAR, 0);
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public PATHSEP(): TerminalNode {
		return this.getToken(RustParser.PATHSEP, 0);
	}
	public useTree_list(): UseTreeContext[] {
		return this.getTypedRuleContexts(UseTreeContext) as UseTreeContext[];
	}
	public useTree(i: number): UseTreeContext {
		return this.getTypedRuleContext(UseTreeContext, i) as UseTreeContext;
	}
	public simplePath(): SimplePathContext {
		return this.getTypedRuleContext(SimplePathContext, 0) as SimplePathContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
	public KW_AS(): TerminalNode {
		return this.getToken(RustParser.KW_AS, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public UNDERSCORE(): TerminalNode {
		return this.getToken(RustParser.UNDERSCORE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_useTree;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitUseTree) {
			return visitor.visitUseTree(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class Function_Context extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public functionQualifiers(): FunctionQualifiersContext {
		return this.getTypedRuleContext(FunctionQualifiersContext, 0) as FunctionQualifiersContext;
	}
	public KW_FN(): TerminalNode {
		return this.getToken(RustParser.KW_FN, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public blockExpression(): BlockExpressionContext {
		return this.getTypedRuleContext(BlockExpressionContext, 0) as BlockExpressionContext;
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public genericParams(): GenericParamsContext {
		return this.getTypedRuleContext(GenericParamsContext, 0) as GenericParamsContext;
	}
	public functionParameters(): FunctionParametersContext {
		return this.getTypedRuleContext(FunctionParametersContext, 0) as FunctionParametersContext;
	}
	public functionReturnType(): FunctionReturnTypeContext {
		return this.getTypedRuleContext(FunctionReturnTypeContext, 0) as FunctionReturnTypeContext;
	}
	public whereClause(): WhereClauseContext {
		return this.getTypedRuleContext(WhereClauseContext, 0) as WhereClauseContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_function_;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitFunction_) {
			return visitor.visitFunction_(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class FunctionQualifiersContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_CONST(): TerminalNode {
		return this.getToken(RustParser.KW_CONST, 0);
	}
	public KW_ASYNC(): TerminalNode {
		return this.getToken(RustParser.KW_ASYNC, 0);
	}
	public KW_UNSAFE(): TerminalNode {
		return this.getToken(RustParser.KW_UNSAFE, 0);
	}
	public KW_EXTERN(): TerminalNode {
		return this.getToken(RustParser.KW_EXTERN, 0);
	}
	public abi(): AbiContext {
		return this.getTypedRuleContext(AbiContext, 0) as AbiContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_functionQualifiers;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitFunctionQualifiers) {
			return visitor.visitFunctionQualifiers(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class AbiContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public STRING_LITERAL(): TerminalNode {
		return this.getToken(RustParser.STRING_LITERAL, 0);
	}
	public RAW_STRING_LITERAL(): TerminalNode {
		return this.getToken(RustParser.RAW_STRING_LITERAL, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_abi;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitAbi) {
			return visitor.visitAbi(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class FunctionParametersContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public selfParam(): SelfParamContext {
		return this.getTypedRuleContext(SelfParamContext, 0) as SelfParamContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
	public functionParam_list(): FunctionParamContext[] {
		return this.getTypedRuleContexts(FunctionParamContext) as FunctionParamContext[];
	}
	public functionParam(i: number): FunctionParamContext {
		return this.getTypedRuleContext(FunctionParamContext, i) as FunctionParamContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_functionParameters;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitFunctionParameters) {
			return visitor.visitFunctionParameters(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class SelfParamContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public shorthandSelf(): ShorthandSelfContext {
		return this.getTypedRuleContext(ShorthandSelfContext, 0) as ShorthandSelfContext;
	}
	public typedSelf(): TypedSelfContext {
		return this.getTypedRuleContext(TypedSelfContext, 0) as TypedSelfContext;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_selfParam;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitSelfParam) {
			return visitor.visitSelfParam(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ShorthandSelfContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_SELFVALUE(): TerminalNode {
		return this.getToken(RustParser.KW_SELFVALUE, 0);
	}
	public AND(): TerminalNode {
		return this.getToken(RustParser.AND, 0);
	}
	public KW_MUT(): TerminalNode {
		return this.getToken(RustParser.KW_MUT, 0);
	}
	public lifetime(): LifetimeContext {
		return this.getTypedRuleContext(LifetimeContext, 0) as LifetimeContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_shorthandSelf;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitShorthandSelf) {
			return visitor.visitShorthandSelf(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TypedSelfContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_SELFVALUE(): TerminalNode {
		return this.getToken(RustParser.KW_SELFVALUE, 0);
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public KW_MUT(): TerminalNode {
		return this.getToken(RustParser.KW_MUT, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_typedSelf;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTypedSelf) {
			return visitor.visitTypedSelf(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class FunctionParamContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public functionParamPattern(): FunctionParamPatternContext {
		return this.getTypedRuleContext(FunctionParamPatternContext, 0) as FunctionParamPatternContext;
	}
	public DOTDOTDOT(): TerminalNode {
		return this.getToken(RustParser.DOTDOTDOT, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_functionParam;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitFunctionParam) {
			return visitor.visitFunctionParam(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class FunctionParamPatternContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pattern(): PatternContext {
		return this.getTypedRuleContext(PatternContext, 0) as PatternContext;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public DOTDOTDOT(): TerminalNode {
		return this.getToken(RustParser.DOTDOTDOT, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_functionParamPattern;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitFunctionParamPattern) {
			return visitor.visitFunctionParamPattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class FunctionReturnTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public RARROW(): TerminalNode {
		return this.getToken(RustParser.RARROW, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_functionReturnType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitFunctionReturnType) {
			return visitor.visitFunctionReturnType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TypeAliasContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_TYPE(): TerminalNode {
		return this.getToken(RustParser.KW_TYPE, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public genericParams(): GenericParamsContext {
		return this.getTypedRuleContext(GenericParamsContext, 0) as GenericParamsContext;
	}
	public whereClause(): WhereClauseContext {
		return this.getTypedRuleContext(WhereClauseContext, 0) as WhereClauseContext;
	}
	public EQ(): TerminalNode {
		return this.getToken(RustParser.EQ, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_typeAlias;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTypeAlias) {
			return visitor.visitTypeAlias(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class Struct_Context extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public structStruct(): StructStructContext {
		return this.getTypedRuleContext(StructStructContext, 0) as StructStructContext;
	}
	public tupleStruct(): TupleStructContext {
		return this.getTypedRuleContext(TupleStructContext, 0) as TupleStructContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_struct_;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStruct_) {
			return visitor.visitStruct_(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructStructContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_STRUCT(): TerminalNode {
		return this.getToken(RustParser.KW_STRUCT, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public genericParams(): GenericParamsContext {
		return this.getTypedRuleContext(GenericParamsContext, 0) as GenericParamsContext;
	}
	public whereClause(): WhereClauseContext {
		return this.getTypedRuleContext(WhereClauseContext, 0) as WhereClauseContext;
	}
	public structFields(): StructFieldsContext {
		return this.getTypedRuleContext(StructFieldsContext, 0) as StructFieldsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structStruct;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructStruct) {
			return visitor.visitStructStruct(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TupleStructContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_STRUCT(): TerminalNode {
		return this.getToken(RustParser.KW_STRUCT, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public genericParams(): GenericParamsContext {
		return this.getTypedRuleContext(GenericParamsContext, 0) as GenericParamsContext;
	}
	public tupleFields(): TupleFieldsContext {
		return this.getTypedRuleContext(TupleFieldsContext, 0) as TupleFieldsContext;
	}
	public whereClause(): WhereClauseContext {
		return this.getTypedRuleContext(WhereClauseContext, 0) as WhereClauseContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_tupleStruct;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTupleStruct) {
			return visitor.visitTupleStruct(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructFieldsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public structField_list(): StructFieldContext[] {
		return this.getTypedRuleContexts(StructFieldContext) as StructFieldContext[];
	}
	public structField(i: number): StructFieldContext {
		return this.getTypedRuleContext(StructFieldContext, i) as StructFieldContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structFields;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructFields) {
			return visitor.visitStructFields(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructFieldContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
	public visibility(): VisibilityContext {
		return this.getTypedRuleContext(VisibilityContext, 0) as VisibilityContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structField;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructField) {
			return visitor.visitStructField(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TupleFieldsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public tupleField_list(): TupleFieldContext[] {
		return this.getTypedRuleContexts(TupleFieldContext) as TupleFieldContext[];
	}
	public tupleField(i: number): TupleFieldContext {
		return this.getTypedRuleContext(TupleFieldContext, i) as TupleFieldContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_tupleFields;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTupleFields) {
			return visitor.visitTupleFields(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TupleFieldContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
	public visibility(): VisibilityContext {
		return this.getTypedRuleContext(VisibilityContext, 0) as VisibilityContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_tupleField;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTupleField) {
			return visitor.visitTupleField(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class EnumerationContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_ENUM(): TerminalNode {
		return this.getToken(RustParser.KW_ENUM, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public genericParams(): GenericParamsContext {
		return this.getTypedRuleContext(GenericParamsContext, 0) as GenericParamsContext;
	}
	public whereClause(): WhereClauseContext {
		return this.getTypedRuleContext(WhereClauseContext, 0) as WhereClauseContext;
	}
	public enumItems(): EnumItemsContext {
		return this.getTypedRuleContext(EnumItemsContext, 0) as EnumItemsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_enumeration;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitEnumeration) {
			return visitor.visitEnumeration(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class EnumItemsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public enumItem_list(): EnumItemContext[] {
		return this.getTypedRuleContexts(EnumItemContext) as EnumItemContext[];
	}
	public enumItem(i: number): EnumItemContext {
		return this.getTypedRuleContext(EnumItemContext, i) as EnumItemContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_enumItems;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitEnumItems) {
			return visitor.visitEnumItems(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class EnumItemContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
	public visibility(): VisibilityContext {
		return this.getTypedRuleContext(VisibilityContext, 0) as VisibilityContext;
	}
	public enumItemTuple(): EnumItemTupleContext {
		return this.getTypedRuleContext(EnumItemTupleContext, 0) as EnumItemTupleContext;
	}
	public enumItemStruct(): EnumItemStructContext {
		return this.getTypedRuleContext(EnumItemStructContext, 0) as EnumItemStructContext;
	}
	public enumItemDiscriminant(): EnumItemDiscriminantContext {
		return this.getTypedRuleContext(EnumItemDiscriminantContext, 0) as EnumItemDiscriminantContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_enumItem;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitEnumItem) {
			return visitor.visitEnumItem(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class EnumItemTupleContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public tupleFields(): TupleFieldsContext {
		return this.getTypedRuleContext(TupleFieldsContext, 0) as TupleFieldsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_enumItemTuple;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitEnumItemTuple) {
			return visitor.visitEnumItemTuple(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class EnumItemStructContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public structFields(): StructFieldsContext {
		return this.getTypedRuleContext(StructFieldsContext, 0) as StructFieldsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_enumItemStruct;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitEnumItemStruct) {
			return visitor.visitEnumItemStruct(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class EnumItemDiscriminantContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public EQ(): TerminalNode {
		return this.getToken(RustParser.EQ, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_enumItemDiscriminant;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitEnumItemDiscriminant) {
			return visitor.visitEnumItemDiscriminant(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class Union_Context extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_UNION(): TerminalNode {
		return this.getToken(RustParser.KW_UNION, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public structFields(): StructFieldsContext {
		return this.getTypedRuleContext(StructFieldsContext, 0) as StructFieldsContext;
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public genericParams(): GenericParamsContext {
		return this.getTypedRuleContext(GenericParamsContext, 0) as GenericParamsContext;
	}
	public whereClause(): WhereClauseContext {
		return this.getTypedRuleContext(WhereClauseContext, 0) as WhereClauseContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_union_;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitUnion_) {
			return visitor.visitUnion_(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ConstantItemContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_CONST(): TerminalNode {
		return this.getToken(RustParser.KW_CONST, 0);
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public UNDERSCORE(): TerminalNode {
		return this.getToken(RustParser.UNDERSCORE, 0);
	}
	public EQ(): TerminalNode {
		return this.getToken(RustParser.EQ, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_constantItem;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitConstantItem) {
			return visitor.visitConstantItem(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StaticItemContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_STATIC(): TerminalNode {
		return this.getToken(RustParser.KW_STATIC, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public KW_MUT(): TerminalNode {
		return this.getToken(RustParser.KW_MUT, 0);
	}
	public EQ(): TerminalNode {
		return this.getToken(RustParser.EQ, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_staticItem;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStaticItem) {
			return visitor.visitStaticItem(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class Trait_Context extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_TRAIT(): TerminalNode {
		return this.getToken(RustParser.KW_TRAIT, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public KW_UNSAFE(): TerminalNode {
		return this.getToken(RustParser.KW_UNSAFE, 0);
	}
	public genericParams(): GenericParamsContext {
		return this.getTypedRuleContext(GenericParamsContext, 0) as GenericParamsContext;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public whereClause(): WhereClauseContext {
		return this.getTypedRuleContext(WhereClauseContext, 0) as WhereClauseContext;
	}
	public innerAttribute_list(): InnerAttributeContext[] {
		return this.getTypedRuleContexts(InnerAttributeContext) as InnerAttributeContext[];
	}
	public innerAttribute(i: number): InnerAttributeContext {
		return this.getTypedRuleContext(InnerAttributeContext, i) as InnerAttributeContext;
	}
	public associatedItem_list(): AssociatedItemContext[] {
		return this.getTypedRuleContexts(AssociatedItemContext) as AssociatedItemContext[];
	}
	public associatedItem(i: number): AssociatedItemContext {
		return this.getTypedRuleContext(AssociatedItemContext, i) as AssociatedItemContext;
	}
	public typeParamBounds(): TypeParamBoundsContext {
		return this.getTypedRuleContext(TypeParamBoundsContext, 0) as TypeParamBoundsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_trait_;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTrait_) {
			return visitor.visitTrait_(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ImplementationContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public inherentImpl(): InherentImplContext {
		return this.getTypedRuleContext(InherentImplContext, 0) as InherentImplContext;
	}
	public traitImpl(): TraitImplContext {
		return this.getTypedRuleContext(TraitImplContext, 0) as TraitImplContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_implementation;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitImplementation) {
			return visitor.visitImplementation(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class InherentImplContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_IMPL(): TerminalNode {
		return this.getToken(RustParser.KW_IMPL, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public genericParams(): GenericParamsContext {
		return this.getTypedRuleContext(GenericParamsContext, 0) as GenericParamsContext;
	}
	public whereClause(): WhereClauseContext {
		return this.getTypedRuleContext(WhereClauseContext, 0) as WhereClauseContext;
	}
	public innerAttribute_list(): InnerAttributeContext[] {
		return this.getTypedRuleContexts(InnerAttributeContext) as InnerAttributeContext[];
	}
	public innerAttribute(i: number): InnerAttributeContext {
		return this.getTypedRuleContext(InnerAttributeContext, i) as InnerAttributeContext;
	}
	public associatedItem_list(): AssociatedItemContext[] {
		return this.getTypedRuleContexts(AssociatedItemContext) as AssociatedItemContext[];
	}
	public associatedItem(i: number): AssociatedItemContext {
		return this.getTypedRuleContext(AssociatedItemContext, i) as AssociatedItemContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_inherentImpl;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitInherentImpl) {
			return visitor.visitInherentImpl(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TraitImplContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_IMPL(): TerminalNode {
		return this.getToken(RustParser.KW_IMPL, 0);
	}
	public typePath(): TypePathContext {
		return this.getTypedRuleContext(TypePathContext, 0) as TypePathContext;
	}
	public KW_FOR(): TerminalNode {
		return this.getToken(RustParser.KW_FOR, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public KW_UNSAFE(): TerminalNode {
		return this.getToken(RustParser.KW_UNSAFE, 0);
	}
	public genericParams(): GenericParamsContext {
		return this.getTypedRuleContext(GenericParamsContext, 0) as GenericParamsContext;
	}
	public NOT(): TerminalNode {
		return this.getToken(RustParser.NOT, 0);
	}
	public whereClause(): WhereClauseContext {
		return this.getTypedRuleContext(WhereClauseContext, 0) as WhereClauseContext;
	}
	public innerAttribute_list(): InnerAttributeContext[] {
		return this.getTypedRuleContexts(InnerAttributeContext) as InnerAttributeContext[];
	}
	public innerAttribute(i: number): InnerAttributeContext {
		return this.getTypedRuleContext(InnerAttributeContext, i) as InnerAttributeContext;
	}
	public associatedItem_list(): AssociatedItemContext[] {
		return this.getTypedRuleContexts(AssociatedItemContext) as AssociatedItemContext[];
	}
	public associatedItem(i: number): AssociatedItemContext {
		return this.getTypedRuleContext(AssociatedItemContext, i) as AssociatedItemContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_traitImpl;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTraitImpl) {
			return visitor.visitTraitImpl(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ExternBlockContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_EXTERN(): TerminalNode {
		return this.getToken(RustParser.KW_EXTERN, 0);
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public KW_UNSAFE(): TerminalNode {
		return this.getToken(RustParser.KW_UNSAFE, 0);
	}
	public abi(): AbiContext {
		return this.getTypedRuleContext(AbiContext, 0) as AbiContext;
	}
	public innerAttribute_list(): InnerAttributeContext[] {
		return this.getTypedRuleContexts(InnerAttributeContext) as InnerAttributeContext[];
	}
	public innerAttribute(i: number): InnerAttributeContext {
		return this.getTypedRuleContext(InnerAttributeContext, i) as InnerAttributeContext;
	}
	public externalItem_list(): ExternalItemContext[] {
		return this.getTypedRuleContexts(ExternalItemContext) as ExternalItemContext[];
	}
	public externalItem(i: number): ExternalItemContext {
		return this.getTypedRuleContext(ExternalItemContext, i) as ExternalItemContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_externBlock;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitExternBlock) {
			return visitor.visitExternBlock(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ExternalItemContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public macroInvocationSemi(): MacroInvocationSemiContext {
		return this.getTypedRuleContext(MacroInvocationSemiContext, 0) as MacroInvocationSemiContext;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
	public staticItem(): StaticItemContext {
		return this.getTypedRuleContext(StaticItemContext, 0) as StaticItemContext;
	}
	public function_(): Function_Context {
		return this.getTypedRuleContext(Function_Context, 0) as Function_Context;
	}
	public visibility(): VisibilityContext {
		return this.getTypedRuleContext(VisibilityContext, 0) as VisibilityContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_externalItem;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitExternalItem) {
			return visitor.visitExternalItem(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class GenericParamsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LT(): TerminalNode {
		return this.getToken(RustParser.LT, 0);
	}
	public GT(): TerminalNode {
		return this.getToken(RustParser.GT, 0);
	}
	public genericParam_list(): GenericParamContext[] {
		return this.getTypedRuleContexts(GenericParamContext) as GenericParamContext[];
	}
	public genericParam(i: number): GenericParamContext {
		return this.getTypedRuleContext(GenericParamContext, i) as GenericParamContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_genericParams;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitGenericParams) {
			return visitor.visitGenericParams(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class GenericParamContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public lifetimeParam(): LifetimeParamContext {
		return this.getTypedRuleContext(LifetimeParamContext, 0) as LifetimeParamContext;
	}
	public typeParam(): TypeParamContext {
		return this.getTypedRuleContext(TypeParamContext, 0) as TypeParamContext;
	}
	public constParam(): ConstParamContext {
		return this.getTypedRuleContext(ConstParamContext, 0) as ConstParamContext;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_genericParam;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitGenericParam) {
			return visitor.visitGenericParam(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class LifetimeParamContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LIFETIME_OR_LABEL(): TerminalNode {
		return this.getToken(RustParser.LIFETIME_OR_LABEL, 0);
	}
	public outerAttribute(): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, 0) as OuterAttributeContext;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public lifetimeBounds(): LifetimeBoundsContext {
		return this.getTypedRuleContext(LifetimeBoundsContext, 0) as LifetimeBoundsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_lifetimeParam;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitLifetimeParam) {
			return visitor.visitLifetimeParam(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TypeParamContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public outerAttribute(): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, 0) as OuterAttributeContext;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public EQ(): TerminalNode {
		return this.getToken(RustParser.EQ, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public typeParamBounds(): TypeParamBoundsContext {
		return this.getTypedRuleContext(TypeParamBoundsContext, 0) as TypeParamBoundsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_typeParam;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTypeParam) {
			return visitor.visitTypeParam(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ConstParamContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_CONST(): TerminalNode {
		return this.getToken(RustParser.KW_CONST, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_constParam;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitConstParam) {
			return visitor.visitConstParam(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class WhereClauseContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_WHERE(): TerminalNode {
		return this.getToken(RustParser.KW_WHERE, 0);
	}
	public whereClauseItem_list(): WhereClauseItemContext[] {
		return this.getTypedRuleContexts(WhereClauseItemContext) as WhereClauseItemContext[];
	}
	public whereClauseItem(i: number): WhereClauseItemContext {
		return this.getTypedRuleContext(WhereClauseItemContext, i) as WhereClauseItemContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_whereClause;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitWhereClause) {
			return visitor.visitWhereClause(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class WhereClauseItemContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public lifetimeWhereClauseItem(): LifetimeWhereClauseItemContext {
		return this.getTypedRuleContext(LifetimeWhereClauseItemContext, 0) as LifetimeWhereClauseItemContext;
	}
	public typeBoundWhereClauseItem(): TypeBoundWhereClauseItemContext {
		return this.getTypedRuleContext(TypeBoundWhereClauseItemContext, 0) as TypeBoundWhereClauseItemContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_whereClauseItem;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitWhereClauseItem) {
			return visitor.visitWhereClauseItem(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class LifetimeWhereClauseItemContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public lifetime(): LifetimeContext {
		return this.getTypedRuleContext(LifetimeContext, 0) as LifetimeContext;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public lifetimeBounds(): LifetimeBoundsContext {
		return this.getTypedRuleContext(LifetimeBoundsContext, 0) as LifetimeBoundsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_lifetimeWhereClauseItem;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitLifetimeWhereClauseItem) {
			return visitor.visitLifetimeWhereClauseItem(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TypeBoundWhereClauseItemContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public forLifetimes(): ForLifetimesContext {
		return this.getTypedRuleContext(ForLifetimesContext, 0) as ForLifetimesContext;
	}
	public typeParamBounds(): TypeParamBoundsContext {
		return this.getTypedRuleContext(TypeParamBoundsContext, 0) as TypeParamBoundsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_typeBoundWhereClauseItem;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTypeBoundWhereClauseItem) {
			return visitor.visitTypeBoundWhereClauseItem(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ForLifetimesContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_FOR(): TerminalNode {
		return this.getToken(RustParser.KW_FOR, 0);
	}
	public genericParams(): GenericParamsContext {
		return this.getTypedRuleContext(GenericParamsContext, 0) as GenericParamsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_forLifetimes;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitForLifetimes) {
			return visitor.visitForLifetimes(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class AssociatedItemContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public macroInvocationSemi(): MacroInvocationSemiContext {
		return this.getTypedRuleContext(MacroInvocationSemiContext, 0) as MacroInvocationSemiContext;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
	public typeAlias(): TypeAliasContext {
		return this.getTypedRuleContext(TypeAliasContext, 0) as TypeAliasContext;
	}
	public constantItem(): ConstantItemContext {
		return this.getTypedRuleContext(ConstantItemContext, 0) as ConstantItemContext;
	}
	public function_(): Function_Context {
		return this.getTypedRuleContext(Function_Context, 0) as Function_Context;
	}
	public visibility(): VisibilityContext {
		return this.getTypedRuleContext(VisibilityContext, 0) as VisibilityContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_associatedItem;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitAssociatedItem) {
			return visitor.visitAssociatedItem(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class InnerAttributeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public POUND(): TerminalNode {
		return this.getToken(RustParser.POUND, 0);
	}
	public NOT(): TerminalNode {
		return this.getToken(RustParser.NOT, 0);
	}
	public LSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.LSQUAREBRACKET, 0);
	}
	public attr(): AttrContext {
		return this.getTypedRuleContext(AttrContext, 0) as AttrContext;
	}
	public RSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.RSQUAREBRACKET, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_innerAttribute;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitInnerAttribute) {
			return visitor.visitInnerAttribute(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class OuterAttributeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public POUND(): TerminalNode {
		return this.getToken(RustParser.POUND, 0);
	}
	public LSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.LSQUAREBRACKET, 0);
	}
	public attr(): AttrContext {
		return this.getTypedRuleContext(AttrContext, 0) as AttrContext;
	}
	public RSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.RSQUAREBRACKET, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_outerAttribute;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitOuterAttribute) {
			return visitor.visitOuterAttribute(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class AttrContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public simplePath(): SimplePathContext {
		return this.getTypedRuleContext(SimplePathContext, 0) as SimplePathContext;
	}
	public attrInput(): AttrInputContext {
		return this.getTypedRuleContext(AttrInputContext, 0) as AttrInputContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_attr;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitAttr) {
			return visitor.visitAttr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class AttrInputContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public delimTokenTree(): DelimTokenTreeContext {
		return this.getTypedRuleContext(DelimTokenTreeContext, 0) as DelimTokenTreeContext;
	}
	public EQ(): TerminalNode {
		return this.getToken(RustParser.EQ, 0);
	}
	public literalExpression(): LiteralExpressionContext {
		return this.getTypedRuleContext(LiteralExpressionContext, 0) as LiteralExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_attrInput;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitAttrInput) {
			return visitor.visitAttrInput(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StatementContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public item(): ItemContext {
		return this.getTypedRuleContext(ItemContext, 0) as ItemContext;
	}
	public letStatement(): LetStatementContext {
		return this.getTypedRuleContext(LetStatementContext, 0) as LetStatementContext;
	}
	public expressionStatement(): ExpressionStatementContext {
		return this.getTypedRuleContext(ExpressionStatementContext, 0) as ExpressionStatementContext;
	}
	public macroInvocationSemi(): MacroInvocationSemiContext {
		return this.getTypedRuleContext(MacroInvocationSemiContext, 0) as MacroInvocationSemiContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_statement;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStatement) {
			return visitor.visitStatement(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class LetStatementContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_LET(): TerminalNode {
		return this.getToken(RustParser.KW_LET, 0);
	}
	public patternNoTopAlt(): PatternNoTopAltContext {
		return this.getTypedRuleContext(PatternNoTopAltContext, 0) as PatternNoTopAltContext;
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public EQ(): TerminalNode {
		return this.getToken(RustParser.EQ, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public KW_ELSE(): TerminalNode {
		return this.getToken(RustParser.KW_ELSE, 0);
	}
	public blockExpression(): BlockExpressionContext {
		return this.getTypedRuleContext(BlockExpressionContext, 0) as BlockExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_letStatement;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitLetStatement) {
			return visitor.visitLetStatement(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ExpressionStatementContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public expressionWithBlock(): ExpressionWithBlockContext {
		return this.getTypedRuleContext(ExpressionWithBlockContext, 0) as ExpressionWithBlockContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_expressionStatement;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitExpressionStatement) {
			return visitor.visitExpressionStatement(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_expression;
	}
	public override copyFrom(ctx: ExpressionContext): void {
		super.copyFrom(ctx);
	}
}
export class TypeCastExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public KW_AS(): TerminalNode {
		return this.getToken(RustParser.KW_AS, 0);
	}
	public typeNoBounds(): TypeNoBoundsContext {
		return this.getTypedRuleContext(TypeNoBoundsContext, 0) as TypeNoBoundsContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTypeCastExpression) {
			return visitor.visitTypeCastExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class PathExpression_Context extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public pathExpression(): PathExpressionContext {
		return this.getTypedRuleContext(PathExpressionContext, 0) as PathExpressionContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitPathExpression_) {
			return visitor.visitPathExpression_(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class TupleExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public innerAttribute_list(): InnerAttributeContext[] {
		return this.getTypedRuleContexts(InnerAttributeContext) as InnerAttributeContext[];
	}
	public innerAttribute(i: number): InnerAttributeContext {
		return this.getTypedRuleContext(InnerAttributeContext, i) as InnerAttributeContext;
	}
	public tupleElements(): TupleElementsContext {
		return this.getTypedRuleContext(TupleElementsContext, 0) as TupleElementsContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTupleExpression) {
			return visitor.visitTupleExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class IndexExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression_list(): ExpressionContext[] {
		return this.getTypedRuleContexts(ExpressionContext) as ExpressionContext[];
	}
	public expression(i: number): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, i) as ExpressionContext;
	}
	public LSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.LSQUAREBRACKET, 0);
	}
	public RSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.RSQUAREBRACKET, 0);
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitIndexExpression) {
			return visitor.visitIndexExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class RangeExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public DOTDOT(): TerminalNode {
		return this.getToken(RustParser.DOTDOT, 0);
	}
	public expression_list(): ExpressionContext[] {
		return this.getTypedRuleContexts(ExpressionContext) as ExpressionContext[];
	}
	public expression(i: number): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, i) as ExpressionContext;
	}
	public DOTDOTEQ(): TerminalNode {
		return this.getToken(RustParser.DOTDOTEQ, 0);
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitRangeExpression) {
			return visitor.visitRangeExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class MacroInvocationAsExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public macroInvocation(): MacroInvocationContext {
		return this.getTypedRuleContext(MacroInvocationContext, 0) as MacroInvocationContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroInvocationAsExpression) {
			return visitor.visitMacroInvocationAsExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class ReturnExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public KW_RETURN(): TerminalNode {
		return this.getToken(RustParser.KW_RETURN, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitReturnExpression) {
			return visitor.visitReturnExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class AwaitExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public DOT(): TerminalNode {
		return this.getToken(RustParser.DOT, 0);
	}
	public KW_AWAIT(): TerminalNode {
		return this.getToken(RustParser.KW_AWAIT, 0);
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitAwaitExpression) {
			return visitor.visitAwaitExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class ErrorPropagationExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public QUESTION(): TerminalNode {
		return this.getToken(RustParser.QUESTION, 0);
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitErrorPropagationExpression) {
			return visitor.visitErrorPropagationExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class ContinueExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public KW_CONTINUE(): TerminalNode {
		return this.getToken(RustParser.KW_CONTINUE, 0);
	}
	public LIFETIME_OR_LABEL(): TerminalNode {
		return this.getToken(RustParser.LIFETIME_OR_LABEL, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitContinueExpression) {
			return visitor.visitContinueExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class AssignmentExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression_list(): ExpressionContext[] {
		return this.getTypedRuleContexts(ExpressionContext) as ExpressionContext[];
	}
	public expression(i: number): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, i) as ExpressionContext;
	}
	public EQ(): TerminalNode {
		return this.getToken(RustParser.EQ, 0);
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitAssignmentExpression) {
			return visitor.visitAssignmentExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class MethodCallExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public DOT(): TerminalNode {
		return this.getToken(RustParser.DOT, 0);
	}
	public pathExprSegment(): PathExprSegmentContext {
		return this.getTypedRuleContext(PathExprSegmentContext, 0) as PathExprSegmentContext;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public callParams(): CallParamsContext {
		return this.getTypedRuleContext(CallParamsContext, 0) as CallParamsContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMethodCallExpression) {
			return visitor.visitMethodCallExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class LiteralExpression_Context extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public literalExpression(): LiteralExpressionContext {
		return this.getTypedRuleContext(LiteralExpressionContext, 0) as LiteralExpressionContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitLiteralExpression_) {
			return visitor.visitLiteralExpression_(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class StructExpression_Context extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public structExpression(): StructExpressionContext {
		return this.getTypedRuleContext(StructExpressionContext, 0) as StructExpressionContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructExpression_) {
			return visitor.visitStructExpression_(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class TupleIndexingExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public DOT(): TerminalNode {
		return this.getToken(RustParser.DOT, 0);
	}
	public tupleIndex(): TupleIndexContext {
		return this.getTypedRuleContext(TupleIndexContext, 0) as TupleIndexContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTupleIndexingExpression) {
			return visitor.visitTupleIndexingExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class NegationExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public MINUS(): TerminalNode {
		return this.getToken(RustParser.MINUS, 0);
	}
	public NOT(): TerminalNode {
		return this.getToken(RustParser.NOT, 0);
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitNegationExpression) {
			return visitor.visitNegationExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class CallExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public callParams(): CallParamsContext {
		return this.getTypedRuleContext(CallParamsContext, 0) as CallParamsContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitCallExpression) {
			return visitor.visitCallExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class LazyBooleanExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression_list(): ExpressionContext[] {
		return this.getTypedRuleContexts(ExpressionContext) as ExpressionContext[];
	}
	public expression(i: number): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, i) as ExpressionContext;
	}
	public ANDAND(): TerminalNode {
		return this.getToken(RustParser.ANDAND, 0);
	}
	public OROR(): TerminalNode {
		return this.getToken(RustParser.OROR, 0);
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitLazyBooleanExpression) {
			return visitor.visitLazyBooleanExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class DereferenceExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public STAR(): TerminalNode {
		return this.getToken(RustParser.STAR, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitDereferenceExpression) {
			return visitor.visitDereferenceExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class ExpressionWithBlock_Context extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expressionWithBlock(): ExpressionWithBlockContext {
		return this.getTypedRuleContext(ExpressionWithBlockContext, 0) as ExpressionWithBlockContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitExpressionWithBlock_) {
			return visitor.visitExpressionWithBlock_(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class GroupedExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public innerAttribute_list(): InnerAttributeContext[] {
		return this.getTypedRuleContexts(InnerAttributeContext) as InnerAttributeContext[];
	}
	public innerAttribute(i: number): InnerAttributeContext {
		return this.getTypedRuleContext(InnerAttributeContext, i) as InnerAttributeContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitGroupedExpression) {
			return visitor.visitGroupedExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class BreakExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public KW_BREAK(): TerminalNode {
		return this.getToken(RustParser.KW_BREAK, 0);
	}
	public LIFETIME_OR_LABEL(): TerminalNode {
		return this.getToken(RustParser.LIFETIME_OR_LABEL, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitBreakExpression) {
			return visitor.visitBreakExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class ArithmeticOrLogicalExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression_list(): ExpressionContext[] {
		return this.getTypedRuleContexts(ExpressionContext) as ExpressionContext[];
	}
	public expression(i: number): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, i) as ExpressionContext;
	}
	public STAR(): TerminalNode {
		return this.getToken(RustParser.STAR, 0);
	}
	public SLASH(): TerminalNode {
		return this.getToken(RustParser.SLASH, 0);
	}
	public PERCENT(): TerminalNode {
		return this.getToken(RustParser.PERCENT, 0);
	}
	public PLUS(): TerminalNode {
		return this.getToken(RustParser.PLUS, 0);
	}
	public MINUS(): TerminalNode {
		return this.getToken(RustParser.MINUS, 0);
	}
	public shl(): ShlContext {
		return this.getTypedRuleContext(ShlContext, 0) as ShlContext;
	}
	public shr(): ShrContext {
		return this.getTypedRuleContext(ShrContext, 0) as ShrContext;
	}
	public AND(): TerminalNode {
		return this.getToken(RustParser.AND, 0);
	}
	public CARET(): TerminalNode {
		return this.getToken(RustParser.CARET, 0);
	}
	public OR(): TerminalNode {
		return this.getToken(RustParser.OR, 0);
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitArithmeticOrLogicalExpression) {
			return visitor.visitArithmeticOrLogicalExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class FieldExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public DOT(): TerminalNode {
		return this.getToken(RustParser.DOT, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitFieldExpression) {
			return visitor.visitFieldExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class EnumerationVariantExpression_Context extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public enumerationVariantExpression(): EnumerationVariantExpressionContext {
		return this.getTypedRuleContext(EnumerationVariantExpressionContext, 0) as EnumerationVariantExpressionContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitEnumerationVariantExpression_) {
			return visitor.visitEnumerationVariantExpression_(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class ComparisonExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression_list(): ExpressionContext[] {
		return this.getTypedRuleContexts(ExpressionContext) as ExpressionContext[];
	}
	public expression(i: number): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, i) as ExpressionContext;
	}
	public comparisonOperator(): ComparisonOperatorContext {
		return this.getTypedRuleContext(ComparisonOperatorContext, 0) as ComparisonOperatorContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitComparisonExpression) {
			return visitor.visitComparisonExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class AttributedExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitAttributedExpression) {
			return visitor.visitAttributedExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class BorrowExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public AND(): TerminalNode {
		return this.getToken(RustParser.AND, 0);
	}
	public ANDAND(): TerminalNode {
		return this.getToken(RustParser.ANDAND, 0);
	}
	public KW_MUT(): TerminalNode {
		return this.getToken(RustParser.KW_MUT, 0);
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitBorrowExpression) {
			return visitor.visitBorrowExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class CompoundAssignmentExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public expression_list(): ExpressionContext[] {
		return this.getTypedRuleContexts(ExpressionContext) as ExpressionContext[];
	}
	public expression(i: number): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, i) as ExpressionContext;
	}
	public compoundAssignOperator(): CompoundAssignOperatorContext {
		return this.getTypedRuleContext(CompoundAssignOperatorContext, 0) as CompoundAssignOperatorContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitCompoundAssignmentExpression) {
			return visitor.visitCompoundAssignmentExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class ClosureExpression_Context extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public closureExpression(): ClosureExpressionContext {
		return this.getTypedRuleContext(ClosureExpressionContext, 0) as ClosureExpressionContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitClosureExpression_) {
			return visitor.visitClosureExpression_(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class ArrayExpressionContext extends ExpressionContext {
	constructor(parser: RustParser, ctx: ExpressionContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public LSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.LSQUAREBRACKET, 0);
	}
	public RSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.RSQUAREBRACKET, 0);
	}
	public innerAttribute_list(): InnerAttributeContext[] {
		return this.getTypedRuleContexts(InnerAttributeContext) as InnerAttributeContext[];
	}
	public innerAttribute(i: number): InnerAttributeContext {
		return this.getTypedRuleContext(InnerAttributeContext, i) as InnerAttributeContext;
	}
	public arrayElements(): ArrayElementsContext {
		return this.getTypedRuleContext(ArrayElementsContext, 0) as ArrayElementsContext;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitArrayExpression) {
			return visitor.visitArrayExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ComparisonOperatorContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public EQEQ(): TerminalNode {
		return this.getToken(RustParser.EQEQ, 0);
	}
	public NE(): TerminalNode {
		return this.getToken(RustParser.NE, 0);
	}
	public GT(): TerminalNode {
		return this.getToken(RustParser.GT, 0);
	}
	public LT(): TerminalNode {
		return this.getToken(RustParser.LT, 0);
	}
	public GE(): TerminalNode {
		return this.getToken(RustParser.GE, 0);
	}
	public LE(): TerminalNode {
		return this.getToken(RustParser.LE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_comparisonOperator;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitComparisonOperator) {
			return visitor.visitComparisonOperator(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class CompoundAssignOperatorContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public PLUSEQ(): TerminalNode {
		return this.getToken(RustParser.PLUSEQ, 0);
	}
	public MINUSEQ(): TerminalNode {
		return this.getToken(RustParser.MINUSEQ, 0);
	}
	public STAREQ(): TerminalNode {
		return this.getToken(RustParser.STAREQ, 0);
	}
	public SLASHEQ(): TerminalNode {
		return this.getToken(RustParser.SLASHEQ, 0);
	}
	public PERCENTEQ(): TerminalNode {
		return this.getToken(RustParser.PERCENTEQ, 0);
	}
	public ANDEQ(): TerminalNode {
		return this.getToken(RustParser.ANDEQ, 0);
	}
	public OREQ(): TerminalNode {
		return this.getToken(RustParser.OREQ, 0);
	}
	public CARETEQ(): TerminalNode {
		return this.getToken(RustParser.CARETEQ, 0);
	}
	public SHLEQ(): TerminalNode {
		return this.getToken(RustParser.SHLEQ, 0);
	}
	public SHREQ(): TerminalNode {
		return this.getToken(RustParser.SHREQ, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_compoundAssignOperator;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitCompoundAssignOperator) {
			return visitor.visitCompoundAssignOperator(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ExpressionWithBlockContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public expressionWithBlock(): ExpressionWithBlockContext {
		return this.getTypedRuleContext(ExpressionWithBlockContext, 0) as ExpressionWithBlockContext;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
	public blockExpression(): BlockExpressionContext {
		return this.getTypedRuleContext(BlockExpressionContext, 0) as BlockExpressionContext;
	}
	public loopLabel(): LoopLabelContext {
		return this.getTypedRuleContext(LoopLabelContext, 0) as LoopLabelContext;
	}
	public asyncBlockExpression(): AsyncBlockExpressionContext {
		return this.getTypedRuleContext(AsyncBlockExpressionContext, 0) as AsyncBlockExpressionContext;
	}
	public unsafeBlockExpression(): UnsafeBlockExpressionContext {
		return this.getTypedRuleContext(UnsafeBlockExpressionContext, 0) as UnsafeBlockExpressionContext;
	}
	public loopExpression(): LoopExpressionContext {
		return this.getTypedRuleContext(LoopExpressionContext, 0) as LoopExpressionContext;
	}
	public ifExpression(): IfExpressionContext {
		return this.getTypedRuleContext(IfExpressionContext, 0) as IfExpressionContext;
	}
	public ifLetExpression(): IfLetExpressionContext {
		return this.getTypedRuleContext(IfLetExpressionContext, 0) as IfLetExpressionContext;
	}
	public matchExpression(): MatchExpressionContext {
		return this.getTypedRuleContext(MatchExpressionContext, 0) as MatchExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_expressionWithBlock;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitExpressionWithBlock) {
			return visitor.visitExpressionWithBlock(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class LiteralExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public CHAR_LITERAL(): TerminalNode {
		return this.getToken(RustParser.CHAR_LITERAL, 0);
	}
	public STRING_LITERAL(): TerminalNode {
		return this.getToken(RustParser.STRING_LITERAL, 0);
	}
	public RAW_STRING_LITERAL(): TerminalNode {
		return this.getToken(RustParser.RAW_STRING_LITERAL, 0);
	}
	public BYTE_LITERAL(): TerminalNode {
		return this.getToken(RustParser.BYTE_LITERAL, 0);
	}
	public BYTE_STRING_LITERAL(): TerminalNode {
		return this.getToken(RustParser.BYTE_STRING_LITERAL, 0);
	}
	public RAW_BYTE_STRING_LITERAL(): TerminalNode {
		return this.getToken(RustParser.RAW_BYTE_STRING_LITERAL, 0);
	}
	public INTEGER_LITERAL(): TerminalNode {
		return this.getToken(RustParser.INTEGER_LITERAL, 0);
	}
	public FLOAT_LITERAL(): TerminalNode {
		return this.getToken(RustParser.FLOAT_LITERAL, 0);
	}
	public KW_TRUE(): TerminalNode {
		return this.getToken(RustParser.KW_TRUE, 0);
	}
	public KW_FALSE(): TerminalNode {
		return this.getToken(RustParser.KW_FALSE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_literalExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitLiteralExpression) {
			return visitor.visitLiteralExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class PathExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pathInExpression(): PathInExpressionContext {
		return this.getTypedRuleContext(PathInExpressionContext, 0) as PathInExpressionContext;
	}
	public qualifiedPathInExpression(): QualifiedPathInExpressionContext {
		return this.getTypedRuleContext(QualifiedPathInExpressionContext, 0) as QualifiedPathInExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_pathExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitPathExpression) {
			return visitor.visitPathExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class BlockExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public innerAttribute_list(): InnerAttributeContext[] {
		return this.getTypedRuleContexts(InnerAttributeContext) as InnerAttributeContext[];
	}
	public innerAttribute(i: number): InnerAttributeContext {
		return this.getTypedRuleContext(InnerAttributeContext, i) as InnerAttributeContext;
	}
	public statements(): StatementsContext {
		return this.getTypedRuleContext(StatementsContext, 0) as StatementsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_blockExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitBlockExpression) {
			return visitor.visitBlockExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StatementsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public statement_list(): StatementContext[] {
		return this.getTypedRuleContexts(StatementContext) as StatementContext[];
	}
	public statement(i: number): StatementContext {
		return this.getTypedRuleContext(StatementContext, i) as StatementContext;
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_statements;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStatements) {
			return visitor.visitStatements(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class AsyncBlockExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_ASYNC(): TerminalNode {
		return this.getToken(RustParser.KW_ASYNC, 0);
	}
	public blockExpression(): BlockExpressionContext {
		return this.getTypedRuleContext(BlockExpressionContext, 0) as BlockExpressionContext;
	}
	public KW_MOVE(): TerminalNode {
		return this.getToken(RustParser.KW_MOVE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_asyncBlockExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitAsyncBlockExpression) {
			return visitor.visitAsyncBlockExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class UnsafeBlockExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_UNSAFE(): TerminalNode {
		return this.getToken(RustParser.KW_UNSAFE, 0);
	}
	public blockExpression(): BlockExpressionContext {
		return this.getTypedRuleContext(BlockExpressionContext, 0) as BlockExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_unsafeBlockExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitUnsafeBlockExpression) {
			return visitor.visitUnsafeBlockExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ArrayElementsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public expression_list(): ExpressionContext[] {
		return this.getTypedRuleContexts(ExpressionContext) as ExpressionContext[];
	}
	public expression(i: number): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, i) as ExpressionContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_arrayElements;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitArrayElements) {
			return visitor.visitArrayElements(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TupleElementsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public expression_list(): ExpressionContext[] {
		return this.getTypedRuleContexts(ExpressionContext) as ExpressionContext[];
	}
	public expression(i: number): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, i) as ExpressionContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_tupleElements;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTupleElements) {
			return visitor.visitTupleElements(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TupleIndexContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public INTEGER_LITERAL(): TerminalNode {
		return this.getToken(RustParser.INTEGER_LITERAL, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_tupleIndex;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTupleIndex) {
			return visitor.visitTupleIndex(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public structExprStruct(): StructExprStructContext {
		return this.getTypedRuleContext(StructExprStructContext, 0) as StructExprStructContext;
	}
	public structExprTuple(): StructExprTupleContext {
		return this.getTypedRuleContext(StructExprTupleContext, 0) as StructExprTupleContext;
	}
	public structExprUnit(): StructExprUnitContext {
		return this.getTypedRuleContext(StructExprUnitContext, 0) as StructExprUnitContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructExpression) {
			return visitor.visitStructExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructExprStructContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pathInExpression(): PathInExpressionContext {
		return this.getTypedRuleContext(PathInExpressionContext, 0) as PathInExpressionContext;
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public innerAttribute_list(): InnerAttributeContext[] {
		return this.getTypedRuleContexts(InnerAttributeContext) as InnerAttributeContext[];
	}
	public innerAttribute(i: number): InnerAttributeContext {
		return this.getTypedRuleContext(InnerAttributeContext, i) as InnerAttributeContext;
	}
	public structExprFields(): StructExprFieldsContext {
		return this.getTypedRuleContext(StructExprFieldsContext, 0) as StructExprFieldsContext;
	}
	public structBase(): StructBaseContext {
		return this.getTypedRuleContext(StructBaseContext, 0) as StructBaseContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structExprStruct;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructExprStruct) {
			return visitor.visitStructExprStruct(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructExprFieldsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public structExprField_list(): StructExprFieldContext[] {
		return this.getTypedRuleContexts(StructExprFieldContext) as StructExprFieldContext[];
	}
	public structExprField(i: number): StructExprFieldContext {
		return this.getTypedRuleContext(StructExprFieldContext, i) as StructExprFieldContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
	public structBase(): StructBaseContext {
		return this.getTypedRuleContext(StructBaseContext, 0) as StructBaseContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structExprFields;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructExprFields) {
			return visitor.visitStructExprFields(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructExprFieldContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
	public tupleIndex(): TupleIndexContext {
		return this.getTypedRuleContext(TupleIndexContext, 0) as TupleIndexContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structExprField;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructExprField) {
			return visitor.visitStructExprField(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructBaseContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public DOTDOT(): TerminalNode {
		return this.getToken(RustParser.DOTDOT, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structBase;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructBase) {
			return visitor.visitStructBase(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructExprTupleContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pathInExpression(): PathInExpressionContext {
		return this.getTypedRuleContext(PathInExpressionContext, 0) as PathInExpressionContext;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public innerAttribute_list(): InnerAttributeContext[] {
		return this.getTypedRuleContexts(InnerAttributeContext) as InnerAttributeContext[];
	}
	public innerAttribute(i: number): InnerAttributeContext {
		return this.getTypedRuleContext(InnerAttributeContext, i) as InnerAttributeContext;
	}
	public expression_list(): ExpressionContext[] {
		return this.getTypedRuleContexts(ExpressionContext) as ExpressionContext[];
	}
	public expression(i: number): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, i) as ExpressionContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structExprTuple;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructExprTuple) {
			return visitor.visitStructExprTuple(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructExprUnitContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pathInExpression(): PathInExpressionContext {
		return this.getTypedRuleContext(PathInExpressionContext, 0) as PathInExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structExprUnit;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructExprUnit) {
			return visitor.visitStructExprUnit(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class EnumerationVariantExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public enumExprStruct(): EnumExprStructContext {
		return this.getTypedRuleContext(EnumExprStructContext, 0) as EnumExprStructContext;
	}
	public enumExprTuple(): EnumExprTupleContext {
		return this.getTypedRuleContext(EnumExprTupleContext, 0) as EnumExprTupleContext;
	}
	public enumExprFieldless(): EnumExprFieldlessContext {
		return this.getTypedRuleContext(EnumExprFieldlessContext, 0) as EnumExprFieldlessContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_enumerationVariantExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitEnumerationVariantExpression) {
			return visitor.visitEnumerationVariantExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class EnumExprStructContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pathInExpression(): PathInExpressionContext {
		return this.getTypedRuleContext(PathInExpressionContext, 0) as PathInExpressionContext;
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public enumExprFields(): EnumExprFieldsContext {
		return this.getTypedRuleContext(EnumExprFieldsContext, 0) as EnumExprFieldsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_enumExprStruct;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitEnumExprStruct) {
			return visitor.visitEnumExprStruct(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class EnumExprFieldsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public enumExprField_list(): EnumExprFieldContext[] {
		return this.getTypedRuleContexts(EnumExprFieldContext) as EnumExprFieldContext[];
	}
	public enumExprField(i: number): EnumExprFieldContext {
		return this.getTypedRuleContext(EnumExprFieldContext, i) as EnumExprFieldContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_enumExprFields;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitEnumExprFields) {
			return visitor.visitEnumExprFields(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class EnumExprFieldContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public tupleIndex(): TupleIndexContext {
		return this.getTypedRuleContext(TupleIndexContext, 0) as TupleIndexContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_enumExprField;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitEnumExprField) {
			return visitor.visitEnumExprField(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class EnumExprTupleContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pathInExpression(): PathInExpressionContext {
		return this.getTypedRuleContext(PathInExpressionContext, 0) as PathInExpressionContext;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public expression_list(): ExpressionContext[] {
		return this.getTypedRuleContexts(ExpressionContext) as ExpressionContext[];
	}
	public expression(i: number): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, i) as ExpressionContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_enumExprTuple;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitEnumExprTuple) {
			return visitor.visitEnumExprTuple(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class EnumExprFieldlessContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pathInExpression(): PathInExpressionContext {
		return this.getTypedRuleContext(PathInExpressionContext, 0) as PathInExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_enumExprFieldless;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitEnumExprFieldless) {
			return visitor.visitEnumExprFieldless(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class CallParamsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public expression_list(): ExpressionContext[] {
		return this.getTypedRuleContexts(ExpressionContext) as ExpressionContext[];
	}
	public expression(i: number): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, i) as ExpressionContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_callParams;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitCallParams) {
			return visitor.visitCallParams(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ClosureExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public OROR(): TerminalNode {
		return this.getToken(RustParser.OROR, 0);
	}
	public OR_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.OR);
	}
	public OR(i: number): TerminalNode {
		return this.getToken(RustParser.OR, i);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public RARROW(): TerminalNode {
		return this.getToken(RustParser.RARROW, 0);
	}
	public typeNoBounds(): TypeNoBoundsContext {
		return this.getTypedRuleContext(TypeNoBoundsContext, 0) as TypeNoBoundsContext;
	}
	public blockExpression(): BlockExpressionContext {
		return this.getTypedRuleContext(BlockExpressionContext, 0) as BlockExpressionContext;
	}
	public KW_MOVE(): TerminalNode {
		return this.getToken(RustParser.KW_MOVE, 0);
	}
	public closureParameters(): ClosureParametersContext {
		return this.getTypedRuleContext(ClosureParametersContext, 0) as ClosureParametersContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_closureExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitClosureExpression) {
			return visitor.visitClosureExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ClosureParametersContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public closureParam_list(): ClosureParamContext[] {
		return this.getTypedRuleContexts(ClosureParamContext) as ClosureParamContext[];
	}
	public closureParam(i: number): ClosureParamContext {
		return this.getTypedRuleContext(ClosureParamContext, i) as ClosureParamContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_closureParameters;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitClosureParameters) {
			return visitor.visitClosureParameters(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ClosureParamContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public patternNoTopAlt(): PatternNoTopAltContext {
		return this.getTypedRuleContext(PatternNoTopAltContext, 0) as PatternNoTopAltContext;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_closureParam;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitClosureParam) {
			return visitor.visitClosureParam(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class LoopExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public infiniteLoopExpression(): InfiniteLoopExpressionContext {
		return this.getTypedRuleContext(InfiniteLoopExpressionContext, 0) as InfiniteLoopExpressionContext;
	}
	public predicateLoopExpression(): PredicateLoopExpressionContext {
		return this.getTypedRuleContext(PredicateLoopExpressionContext, 0) as PredicateLoopExpressionContext;
	}
	public predicatePatternLoopExpression(): PredicatePatternLoopExpressionContext {
		return this.getTypedRuleContext(PredicatePatternLoopExpressionContext, 0) as PredicatePatternLoopExpressionContext;
	}
	public iteratorLoopExpression(): IteratorLoopExpressionContext {
		return this.getTypedRuleContext(IteratorLoopExpressionContext, 0) as IteratorLoopExpressionContext;
	}
	public loopLabel(): LoopLabelContext {
		return this.getTypedRuleContext(LoopLabelContext, 0) as LoopLabelContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_loopExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitLoopExpression) {
			return visitor.visitLoopExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class InfiniteLoopExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_LOOP(): TerminalNode {
		return this.getToken(RustParser.KW_LOOP, 0);
	}
	public blockExpression(): BlockExpressionContext {
		return this.getTypedRuleContext(BlockExpressionContext, 0) as BlockExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_infiniteLoopExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitInfiniteLoopExpression) {
			return visitor.visitInfiniteLoopExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class PredicateLoopExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_WHILE(): TerminalNode {
		return this.getToken(RustParser.KW_WHILE, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public blockExpression(): BlockExpressionContext {
		return this.getTypedRuleContext(BlockExpressionContext, 0) as BlockExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_predicateLoopExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitPredicateLoopExpression) {
			return visitor.visitPredicateLoopExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class PredicatePatternLoopExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_WHILE(): TerminalNode {
		return this.getToken(RustParser.KW_WHILE, 0);
	}
	public KW_LET(): TerminalNode {
		return this.getToken(RustParser.KW_LET, 0);
	}
	public pattern(): PatternContext {
		return this.getTypedRuleContext(PatternContext, 0) as PatternContext;
	}
	public EQ(): TerminalNode {
		return this.getToken(RustParser.EQ, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public blockExpression(): BlockExpressionContext {
		return this.getTypedRuleContext(BlockExpressionContext, 0) as BlockExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_predicatePatternLoopExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitPredicatePatternLoopExpression) {
			return visitor.visitPredicatePatternLoopExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class IteratorLoopExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_FOR(): TerminalNode {
		return this.getToken(RustParser.KW_FOR, 0);
	}
	public pattern(): PatternContext {
		return this.getTypedRuleContext(PatternContext, 0) as PatternContext;
	}
	public KW_IN(): TerminalNode {
		return this.getToken(RustParser.KW_IN, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public blockExpression(): BlockExpressionContext {
		return this.getTypedRuleContext(BlockExpressionContext, 0) as BlockExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_iteratorLoopExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitIteratorLoopExpression) {
			return visitor.visitIteratorLoopExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class LoopLabelContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LIFETIME_OR_LABEL(): TerminalNode {
		return this.getToken(RustParser.LIFETIME_OR_LABEL, 0);
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_loopLabel;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitLoopLabel) {
			return visitor.visitLoopLabel(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class IfExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_IF(): TerminalNode {
		return this.getToken(RustParser.KW_IF, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public blockExpression_list(): BlockExpressionContext[] {
		return this.getTypedRuleContexts(BlockExpressionContext) as BlockExpressionContext[];
	}
	public blockExpression(i: number): BlockExpressionContext {
		return this.getTypedRuleContext(BlockExpressionContext, i) as BlockExpressionContext;
	}
	public KW_ELSE(): TerminalNode {
		return this.getToken(RustParser.KW_ELSE, 0);
	}
	public ifExpression(): IfExpressionContext {
		return this.getTypedRuleContext(IfExpressionContext, 0) as IfExpressionContext;
	}
	public ifLetExpression(): IfLetExpressionContext {
		return this.getTypedRuleContext(IfLetExpressionContext, 0) as IfLetExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_ifExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitIfExpression) {
			return visitor.visitIfExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class IfLetExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_IF(): TerminalNode {
		return this.getToken(RustParser.KW_IF, 0);
	}
	public KW_LET(): TerminalNode {
		return this.getToken(RustParser.KW_LET, 0);
	}
	public pattern(): PatternContext {
		return this.getTypedRuleContext(PatternContext, 0) as PatternContext;
	}
	public EQ(): TerminalNode {
		return this.getToken(RustParser.EQ, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public blockExpression_list(): BlockExpressionContext[] {
		return this.getTypedRuleContexts(BlockExpressionContext) as BlockExpressionContext[];
	}
	public blockExpression(i: number): BlockExpressionContext {
		return this.getTypedRuleContext(BlockExpressionContext, i) as BlockExpressionContext;
	}
	public KW_ELSE(): TerminalNode {
		return this.getToken(RustParser.KW_ELSE, 0);
	}
	public ifExpression(): IfExpressionContext {
		return this.getTypedRuleContext(IfExpressionContext, 0) as IfExpressionContext;
	}
	public ifLetExpression(): IfLetExpressionContext {
		return this.getTypedRuleContext(IfLetExpressionContext, 0) as IfLetExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_ifLetExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitIfLetExpression) {
			return visitor.visitIfLetExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MatchExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_MATCH(): TerminalNode {
		return this.getToken(RustParser.KW_MATCH, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public innerAttribute_list(): InnerAttributeContext[] {
		return this.getTypedRuleContexts(InnerAttributeContext) as InnerAttributeContext[];
	}
	public innerAttribute(i: number): InnerAttributeContext {
		return this.getTypedRuleContext(InnerAttributeContext, i) as InnerAttributeContext;
	}
	public matchArms(): MatchArmsContext {
		return this.getTypedRuleContext(MatchArmsContext, 0) as MatchArmsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_matchExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMatchExpression) {
			return visitor.visitMatchExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MatchArmsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public matchArm_list(): MatchArmContext[] {
		return this.getTypedRuleContexts(MatchArmContext) as MatchArmContext[];
	}
	public matchArm(i: number): MatchArmContext {
		return this.getTypedRuleContext(MatchArmContext, i) as MatchArmContext;
	}
	public FATARROW_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.FATARROW);
	}
	public FATARROW(i: number): TerminalNode {
		return this.getToken(RustParser.FATARROW, i);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public matchArmExpression_list(): MatchArmExpressionContext[] {
		return this.getTypedRuleContexts(MatchArmExpressionContext) as MatchArmExpressionContext[];
	}
	public matchArmExpression(i: number): MatchArmExpressionContext {
		return this.getTypedRuleContext(MatchArmExpressionContext, i) as MatchArmExpressionContext;
	}
	public COMMA(): TerminalNode {
		return this.getToken(RustParser.COMMA, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_matchArms;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMatchArms) {
			return visitor.visitMatchArms(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MatchArmExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public COMMA(): TerminalNode {
		return this.getToken(RustParser.COMMA, 0);
	}
	public expressionWithBlock(): ExpressionWithBlockContext {
		return this.getTypedRuleContext(ExpressionWithBlockContext, 0) as ExpressionWithBlockContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_matchArmExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMatchArmExpression) {
			return visitor.visitMatchArmExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MatchArmContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pattern(): PatternContext {
		return this.getTypedRuleContext(PatternContext, 0) as PatternContext;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
	public matchArmGuard(): MatchArmGuardContext {
		return this.getTypedRuleContext(MatchArmGuardContext, 0) as MatchArmGuardContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_matchArm;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMatchArm) {
			return visitor.visitMatchArm(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MatchArmGuardContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_IF(): TerminalNode {
		return this.getToken(RustParser.KW_IF, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_matchArmGuard;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMatchArmGuard) {
			return visitor.visitMatchArmGuard(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class PatternContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public patternNoTopAlt_list(): PatternNoTopAltContext[] {
		return this.getTypedRuleContexts(PatternNoTopAltContext) as PatternNoTopAltContext[];
	}
	public patternNoTopAlt(i: number): PatternNoTopAltContext {
		return this.getTypedRuleContext(PatternNoTopAltContext, i) as PatternNoTopAltContext;
	}
	public OR_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.OR);
	}
	public OR(i: number): TerminalNode {
		return this.getToken(RustParser.OR, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_pattern;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitPattern) {
			return visitor.visitPattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class PatternNoTopAltContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public patternWithoutRange(): PatternWithoutRangeContext {
		return this.getTypedRuleContext(PatternWithoutRangeContext, 0) as PatternWithoutRangeContext;
	}
	public rangePattern(): RangePatternContext {
		return this.getTypedRuleContext(RangePatternContext, 0) as RangePatternContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_patternNoTopAlt;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitPatternNoTopAlt) {
			return visitor.visitPatternNoTopAlt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class PatternWithoutRangeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public literalPattern(): LiteralPatternContext {
		return this.getTypedRuleContext(LiteralPatternContext, 0) as LiteralPatternContext;
	}
	public identifierPattern(): IdentifierPatternContext {
		return this.getTypedRuleContext(IdentifierPatternContext, 0) as IdentifierPatternContext;
	}
	public wildcardPattern(): WildcardPatternContext {
		return this.getTypedRuleContext(WildcardPatternContext, 0) as WildcardPatternContext;
	}
	public restPattern(): RestPatternContext {
		return this.getTypedRuleContext(RestPatternContext, 0) as RestPatternContext;
	}
	public referencePattern(): ReferencePatternContext {
		return this.getTypedRuleContext(ReferencePatternContext, 0) as ReferencePatternContext;
	}
	public structPattern(): StructPatternContext {
		return this.getTypedRuleContext(StructPatternContext, 0) as StructPatternContext;
	}
	public tupleStructPattern(): TupleStructPatternContext {
		return this.getTypedRuleContext(TupleStructPatternContext, 0) as TupleStructPatternContext;
	}
	public tuplePattern(): TuplePatternContext {
		return this.getTypedRuleContext(TuplePatternContext, 0) as TuplePatternContext;
	}
	public groupedPattern(): GroupedPatternContext {
		return this.getTypedRuleContext(GroupedPatternContext, 0) as GroupedPatternContext;
	}
	public slicePattern(): SlicePatternContext {
		return this.getTypedRuleContext(SlicePatternContext, 0) as SlicePatternContext;
	}
	public pathPattern(): PathPatternContext {
		return this.getTypedRuleContext(PathPatternContext, 0) as PathPatternContext;
	}
	public macroInvocation(): MacroInvocationContext {
		return this.getTypedRuleContext(MacroInvocationContext, 0) as MacroInvocationContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_patternWithoutRange;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitPatternWithoutRange) {
			return visitor.visitPatternWithoutRange(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class LiteralPatternContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_TRUE(): TerminalNode {
		return this.getToken(RustParser.KW_TRUE, 0);
	}
	public KW_FALSE(): TerminalNode {
		return this.getToken(RustParser.KW_FALSE, 0);
	}
	public CHAR_LITERAL(): TerminalNode {
		return this.getToken(RustParser.CHAR_LITERAL, 0);
	}
	public BYTE_LITERAL(): TerminalNode {
		return this.getToken(RustParser.BYTE_LITERAL, 0);
	}
	public STRING_LITERAL(): TerminalNode {
		return this.getToken(RustParser.STRING_LITERAL, 0);
	}
	public RAW_STRING_LITERAL(): TerminalNode {
		return this.getToken(RustParser.RAW_STRING_LITERAL, 0);
	}
	public BYTE_STRING_LITERAL(): TerminalNode {
		return this.getToken(RustParser.BYTE_STRING_LITERAL, 0);
	}
	public RAW_BYTE_STRING_LITERAL(): TerminalNode {
		return this.getToken(RustParser.RAW_BYTE_STRING_LITERAL, 0);
	}
	public INTEGER_LITERAL(): TerminalNode {
		return this.getToken(RustParser.INTEGER_LITERAL, 0);
	}
	public MINUS(): TerminalNode {
		return this.getToken(RustParser.MINUS, 0);
	}
	public FLOAT_LITERAL(): TerminalNode {
		return this.getToken(RustParser.FLOAT_LITERAL, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_literalPattern;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitLiteralPattern) {
			return visitor.visitLiteralPattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class IdentifierPatternContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public KW_REF(): TerminalNode {
		return this.getToken(RustParser.KW_REF, 0);
	}
	public KW_MUT(): TerminalNode {
		return this.getToken(RustParser.KW_MUT, 0);
	}
	public AT(): TerminalNode {
		return this.getToken(RustParser.AT, 0);
	}
	public pattern(): PatternContext {
		return this.getTypedRuleContext(PatternContext, 0) as PatternContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_identifierPattern;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitIdentifierPattern) {
			return visitor.visitIdentifierPattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class WildcardPatternContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public UNDERSCORE(): TerminalNode {
		return this.getToken(RustParser.UNDERSCORE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_wildcardPattern;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitWildcardPattern) {
			return visitor.visitWildcardPattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class RestPatternContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public DOTDOT(): TerminalNode {
		return this.getToken(RustParser.DOTDOT, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_restPattern;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitRestPattern) {
			return visitor.visitRestPattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class RangePatternContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_rangePattern;
	}
	public override copyFrom(ctx: RangePatternContext): void {
		super.copyFrom(ctx);
	}
}
export class InclusiveRangePatternContext extends RangePatternContext {
	constructor(parser: RustParser, ctx: RangePatternContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public rangePatternBound_list(): RangePatternBoundContext[] {
		return this.getTypedRuleContexts(RangePatternBoundContext) as RangePatternBoundContext[];
	}
	public rangePatternBound(i: number): RangePatternBoundContext {
		return this.getTypedRuleContext(RangePatternBoundContext, i) as RangePatternBoundContext;
	}
	public DOTDOTEQ(): TerminalNode {
		return this.getToken(RustParser.DOTDOTEQ, 0);
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitInclusiveRangePattern) {
			return visitor.visitInclusiveRangePattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class ObsoleteRangePatternContext extends RangePatternContext {
	constructor(parser: RustParser, ctx: RangePatternContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public rangePatternBound_list(): RangePatternBoundContext[] {
		return this.getTypedRuleContexts(RangePatternBoundContext) as RangePatternBoundContext[];
	}
	public rangePatternBound(i: number): RangePatternBoundContext {
		return this.getTypedRuleContext(RangePatternBoundContext, i) as RangePatternBoundContext;
	}
	public DOTDOTDOT(): TerminalNode {
		return this.getToken(RustParser.DOTDOTDOT, 0);
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitObsoleteRangePattern) {
			return visitor.visitObsoleteRangePattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
export class HalfOpenRangePatternContext extends RangePatternContext {
	constructor(parser: RustParser, ctx: RangePatternContext) {
		super(parser, ctx.parentCtx, ctx.invokingState);
		super.copyFrom(ctx);
	}
	public rangePatternBound(): RangePatternBoundContext {
		return this.getTypedRuleContext(RangePatternBoundContext, 0) as RangePatternBoundContext;
	}
	public DOTDOT(): TerminalNode {
		return this.getToken(RustParser.DOTDOT, 0);
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitHalfOpenRangePattern) {
			return visitor.visitHalfOpenRangePattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class RangePatternBoundContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public CHAR_LITERAL(): TerminalNode {
		return this.getToken(RustParser.CHAR_LITERAL, 0);
	}
	public BYTE_LITERAL(): TerminalNode {
		return this.getToken(RustParser.BYTE_LITERAL, 0);
	}
	public INTEGER_LITERAL(): TerminalNode {
		return this.getToken(RustParser.INTEGER_LITERAL, 0);
	}
	public MINUS(): TerminalNode {
		return this.getToken(RustParser.MINUS, 0);
	}
	public FLOAT_LITERAL(): TerminalNode {
		return this.getToken(RustParser.FLOAT_LITERAL, 0);
	}
	public pathPattern(): PathPatternContext {
		return this.getTypedRuleContext(PathPatternContext, 0) as PathPatternContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_rangePatternBound;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitRangePatternBound) {
			return visitor.visitRangePatternBound(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ReferencePatternContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public patternWithoutRange(): PatternWithoutRangeContext {
		return this.getTypedRuleContext(PatternWithoutRangeContext, 0) as PatternWithoutRangeContext;
	}
	public AND(): TerminalNode {
		return this.getToken(RustParser.AND, 0);
	}
	public ANDAND(): TerminalNode {
		return this.getToken(RustParser.ANDAND, 0);
	}
	public KW_MUT(): TerminalNode {
		return this.getToken(RustParser.KW_MUT, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_referencePattern;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitReferencePattern) {
			return visitor.visitReferencePattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructPatternContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pathInExpression(): PathInExpressionContext {
		return this.getTypedRuleContext(PathInExpressionContext, 0) as PathInExpressionContext;
	}
	public LCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.LCURLYBRACE, 0);
	}
	public RCURLYBRACE(): TerminalNode {
		return this.getToken(RustParser.RCURLYBRACE, 0);
	}
	public structPatternElements(): StructPatternElementsContext {
		return this.getTypedRuleContext(StructPatternElementsContext, 0) as StructPatternElementsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structPattern;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructPattern) {
			return visitor.visitStructPattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructPatternElementsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public structPatternFields(): StructPatternFieldsContext {
		return this.getTypedRuleContext(StructPatternFieldsContext, 0) as StructPatternFieldsContext;
	}
	public COMMA(): TerminalNode {
		return this.getToken(RustParser.COMMA, 0);
	}
	public structPatternEtCetera(): StructPatternEtCeteraContext {
		return this.getTypedRuleContext(StructPatternEtCeteraContext, 0) as StructPatternEtCeteraContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structPatternElements;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructPatternElements) {
			return visitor.visitStructPatternElements(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructPatternFieldsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public structPatternField_list(): StructPatternFieldContext[] {
		return this.getTypedRuleContexts(StructPatternFieldContext) as StructPatternFieldContext[];
	}
	public structPatternField(i: number): StructPatternFieldContext {
		return this.getTypedRuleContext(StructPatternFieldContext, i) as StructPatternFieldContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structPatternFields;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructPatternFields) {
			return visitor.visitStructPatternFields(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructPatternFieldContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public tupleIndex(): TupleIndexContext {
		return this.getTypedRuleContext(TupleIndexContext, 0) as TupleIndexContext;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public pattern(): PatternContext {
		return this.getTypedRuleContext(PatternContext, 0) as PatternContext;
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
	public KW_REF(): TerminalNode {
		return this.getToken(RustParser.KW_REF, 0);
	}
	public KW_MUT(): TerminalNode {
		return this.getToken(RustParser.KW_MUT, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structPatternField;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructPatternField) {
			return visitor.visitStructPatternField(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class StructPatternEtCeteraContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public DOTDOT(): TerminalNode {
		return this.getToken(RustParser.DOTDOT, 0);
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_structPatternEtCetera;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitStructPatternEtCetera) {
			return visitor.visitStructPatternEtCetera(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TupleStructPatternContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pathInExpression(): PathInExpressionContext {
		return this.getTypedRuleContext(PathInExpressionContext, 0) as PathInExpressionContext;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public tupleStructItems(): TupleStructItemsContext {
		return this.getTypedRuleContext(TupleStructItemsContext, 0) as TupleStructItemsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_tupleStructPattern;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTupleStructPattern) {
			return visitor.visitTupleStructPattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TupleStructItemsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pattern_list(): PatternContext[] {
		return this.getTypedRuleContexts(PatternContext) as PatternContext[];
	}
	public pattern(i: number): PatternContext {
		return this.getTypedRuleContext(PatternContext, i) as PatternContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_tupleStructItems;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTupleStructItems) {
			return visitor.visitTupleStructItems(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TuplePatternContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public tuplePatternItems(): TuplePatternItemsContext {
		return this.getTypedRuleContext(TuplePatternItemsContext, 0) as TuplePatternItemsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_tuplePattern;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTuplePattern) {
			return visitor.visitTuplePattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TuplePatternItemsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pattern_list(): PatternContext[] {
		return this.getTypedRuleContexts(PatternContext) as PatternContext[];
	}
	public pattern(i: number): PatternContext {
		return this.getTypedRuleContext(PatternContext, i) as PatternContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
	public restPattern(): RestPatternContext {
		return this.getTypedRuleContext(RestPatternContext, 0) as RestPatternContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_tuplePatternItems;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTuplePatternItems) {
			return visitor.visitTuplePatternItems(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class GroupedPatternContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public pattern(): PatternContext {
		return this.getTypedRuleContext(PatternContext, 0) as PatternContext;
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_groupedPattern;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitGroupedPattern) {
			return visitor.visitGroupedPattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class SlicePatternContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.LSQUAREBRACKET, 0);
	}
	public RSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.RSQUAREBRACKET, 0);
	}
	public slicePatternItems(): SlicePatternItemsContext {
		return this.getTypedRuleContext(SlicePatternItemsContext, 0) as SlicePatternItemsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_slicePattern;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitSlicePattern) {
			return visitor.visitSlicePattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class SlicePatternItemsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pattern_list(): PatternContext[] {
		return this.getTypedRuleContexts(PatternContext) as PatternContext[];
	}
	public pattern(i: number): PatternContext {
		return this.getTypedRuleContext(PatternContext, i) as PatternContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_slicePatternItems;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitSlicePatternItems) {
			return visitor.visitSlicePatternItems(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class PathPatternContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pathInExpression(): PathInExpressionContext {
		return this.getTypedRuleContext(PathInExpressionContext, 0) as PathInExpressionContext;
	}
	public qualifiedPathInExpression(): QualifiedPathInExpressionContext {
		return this.getTypedRuleContext(QualifiedPathInExpressionContext, 0) as QualifiedPathInExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_pathPattern;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitPathPattern) {
			return visitor.visitPathPattern(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class Type_Context extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public typeNoBounds(): TypeNoBoundsContext {
		return this.getTypedRuleContext(TypeNoBoundsContext, 0) as TypeNoBoundsContext;
	}
	public implTraitType(): ImplTraitTypeContext {
		return this.getTypedRuleContext(ImplTraitTypeContext, 0) as ImplTraitTypeContext;
	}
	public traitObjectType(): TraitObjectTypeContext {
		return this.getTypedRuleContext(TraitObjectTypeContext, 0) as TraitObjectTypeContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_type_;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitType_) {
			return visitor.visitType_(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TypeNoBoundsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public parenthesizedType(): ParenthesizedTypeContext {
		return this.getTypedRuleContext(ParenthesizedTypeContext, 0) as ParenthesizedTypeContext;
	}
	public implTraitTypeOneBound(): ImplTraitTypeOneBoundContext {
		return this.getTypedRuleContext(ImplTraitTypeOneBoundContext, 0) as ImplTraitTypeOneBoundContext;
	}
	public traitObjectTypeOneBound(): TraitObjectTypeOneBoundContext {
		return this.getTypedRuleContext(TraitObjectTypeOneBoundContext, 0) as TraitObjectTypeOneBoundContext;
	}
	public typePath(): TypePathContext {
		return this.getTypedRuleContext(TypePathContext, 0) as TypePathContext;
	}
	public tupleType(): TupleTypeContext {
		return this.getTypedRuleContext(TupleTypeContext, 0) as TupleTypeContext;
	}
	public neverType(): NeverTypeContext {
		return this.getTypedRuleContext(NeverTypeContext, 0) as NeverTypeContext;
	}
	public rawPointerType(): RawPointerTypeContext {
		return this.getTypedRuleContext(RawPointerTypeContext, 0) as RawPointerTypeContext;
	}
	public referenceType(): ReferenceTypeContext {
		return this.getTypedRuleContext(ReferenceTypeContext, 0) as ReferenceTypeContext;
	}
	public arrayType(): ArrayTypeContext {
		return this.getTypedRuleContext(ArrayTypeContext, 0) as ArrayTypeContext;
	}
	public sliceType(): SliceTypeContext {
		return this.getTypedRuleContext(SliceTypeContext, 0) as SliceTypeContext;
	}
	public inferredType(): InferredTypeContext {
		return this.getTypedRuleContext(InferredTypeContext, 0) as InferredTypeContext;
	}
	public qualifiedPathInType(): QualifiedPathInTypeContext {
		return this.getTypedRuleContext(QualifiedPathInTypeContext, 0) as QualifiedPathInTypeContext;
	}
	public bareFunctionType(): BareFunctionTypeContext {
		return this.getTypedRuleContext(BareFunctionTypeContext, 0) as BareFunctionTypeContext;
	}
	public macroInvocation(): MacroInvocationContext {
		return this.getTypedRuleContext(MacroInvocationContext, 0) as MacroInvocationContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_typeNoBounds;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTypeNoBounds) {
			return visitor.visitTypeNoBounds(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ParenthesizedTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_parenthesizedType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitParenthesizedType) {
			return visitor.visitParenthesizedType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class NeverTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public NOT(): TerminalNode {
		return this.getToken(RustParser.NOT, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_neverType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitNeverType) {
			return visitor.visitNeverType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TupleTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public type__list(): Type_Context[] {
		return this.getTypedRuleContexts(Type_Context) as Type_Context[];
	}
	public type_(i: number): Type_Context {
		return this.getTypedRuleContext(Type_Context, i) as Type_Context;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_tupleType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTupleType) {
			return visitor.visitTupleType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ArrayTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.LSQUAREBRACKET, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public expression(): ExpressionContext {
		return this.getTypedRuleContext(ExpressionContext, 0) as ExpressionContext;
	}
	public RSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.RSQUAREBRACKET, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_arrayType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitArrayType) {
			return visitor.visitArrayType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class SliceTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.LSQUAREBRACKET, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public RSQUAREBRACKET(): TerminalNode {
		return this.getToken(RustParser.RSQUAREBRACKET, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_sliceType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitSliceType) {
			return visitor.visitSliceType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ReferenceTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public typeNoBounds(): TypeNoBoundsContext {
		return this.getTypedRuleContext(TypeNoBoundsContext, 0) as TypeNoBoundsContext;
	}
	public AND(): TerminalNode {
		return this.getToken(RustParser.AND, 0);
	}
	public ANDAND(): TerminalNode {
		return this.getToken(RustParser.ANDAND, 0);
	}
	public lifetime(): LifetimeContext {
		return this.getTypedRuleContext(LifetimeContext, 0) as LifetimeContext;
	}
	public KW_MUT(): TerminalNode {
		return this.getToken(RustParser.KW_MUT, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_referenceType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitReferenceType) {
			return visitor.visitReferenceType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class RawPointerTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public STAR(): TerminalNode {
		return this.getToken(RustParser.STAR, 0);
	}
	public typeNoBounds(): TypeNoBoundsContext {
		return this.getTypedRuleContext(TypeNoBoundsContext, 0) as TypeNoBoundsContext;
	}
	public KW_MUT(): TerminalNode {
		return this.getToken(RustParser.KW_MUT, 0);
	}
	public KW_CONST(): TerminalNode {
		return this.getToken(RustParser.KW_CONST, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_rawPointerType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitRawPointerType) {
			return visitor.visitRawPointerType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class BareFunctionTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public functionTypeQualifiers(): FunctionTypeQualifiersContext {
		return this.getTypedRuleContext(FunctionTypeQualifiersContext, 0) as FunctionTypeQualifiersContext;
	}
	public KW_FN(): TerminalNode {
		return this.getToken(RustParser.KW_FN, 0);
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public forLifetimes(): ForLifetimesContext {
		return this.getTypedRuleContext(ForLifetimesContext, 0) as ForLifetimesContext;
	}
	public functionParametersMaybeNamedVariadic(): FunctionParametersMaybeNamedVariadicContext {
		return this.getTypedRuleContext(FunctionParametersMaybeNamedVariadicContext, 0) as FunctionParametersMaybeNamedVariadicContext;
	}
	public bareFunctionReturnType(): BareFunctionReturnTypeContext {
		return this.getTypedRuleContext(BareFunctionReturnTypeContext, 0) as BareFunctionReturnTypeContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_bareFunctionType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitBareFunctionType) {
			return visitor.visitBareFunctionType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class FunctionTypeQualifiersContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_UNSAFE(): TerminalNode {
		return this.getToken(RustParser.KW_UNSAFE, 0);
	}
	public KW_EXTERN(): TerminalNode {
		return this.getToken(RustParser.KW_EXTERN, 0);
	}
	public abi(): AbiContext {
		return this.getTypedRuleContext(AbiContext, 0) as AbiContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_functionTypeQualifiers;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitFunctionTypeQualifiers) {
			return visitor.visitFunctionTypeQualifiers(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class BareFunctionReturnTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public RARROW(): TerminalNode {
		return this.getToken(RustParser.RARROW, 0);
	}
	public typeNoBounds(): TypeNoBoundsContext {
		return this.getTypedRuleContext(TypeNoBoundsContext, 0) as TypeNoBoundsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_bareFunctionReturnType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitBareFunctionReturnType) {
			return visitor.visitBareFunctionReturnType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class FunctionParametersMaybeNamedVariadicContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public maybeNamedFunctionParameters(): MaybeNamedFunctionParametersContext {
		return this.getTypedRuleContext(MaybeNamedFunctionParametersContext, 0) as MaybeNamedFunctionParametersContext;
	}
	public maybeNamedFunctionParametersVariadic(): MaybeNamedFunctionParametersVariadicContext {
		return this.getTypedRuleContext(MaybeNamedFunctionParametersVariadicContext, 0) as MaybeNamedFunctionParametersVariadicContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_functionParametersMaybeNamedVariadic;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitFunctionParametersMaybeNamedVariadic) {
			return visitor.visitFunctionParametersMaybeNamedVariadic(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MaybeNamedFunctionParametersContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public maybeNamedParam_list(): MaybeNamedParamContext[] {
		return this.getTypedRuleContexts(MaybeNamedParamContext) as MaybeNamedParamContext[];
	}
	public maybeNamedParam(i: number): MaybeNamedParamContext {
		return this.getTypedRuleContext(MaybeNamedParamContext, i) as MaybeNamedParamContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_maybeNamedFunctionParameters;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMaybeNamedFunctionParameters) {
			return visitor.visitMaybeNamedFunctionParameters(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MaybeNamedParamContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public UNDERSCORE(): TerminalNode {
		return this.getToken(RustParser.UNDERSCORE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_maybeNamedParam;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMaybeNamedParam) {
			return visitor.visitMaybeNamedParam(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MaybeNamedFunctionParametersVariadicContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public maybeNamedParam_list(): MaybeNamedParamContext[] {
		return this.getTypedRuleContexts(MaybeNamedParamContext) as MaybeNamedParamContext[];
	}
	public maybeNamedParam(i: number): MaybeNamedParamContext {
		return this.getTypedRuleContext(MaybeNamedParamContext, i) as MaybeNamedParamContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
	public DOTDOTDOT(): TerminalNode {
		return this.getToken(RustParser.DOTDOTDOT, 0);
	}
	public outerAttribute_list(): OuterAttributeContext[] {
		return this.getTypedRuleContexts(OuterAttributeContext) as OuterAttributeContext[];
	}
	public outerAttribute(i: number): OuterAttributeContext {
		return this.getTypedRuleContext(OuterAttributeContext, i) as OuterAttributeContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_maybeNamedFunctionParametersVariadic;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMaybeNamedFunctionParametersVariadic) {
			return visitor.visitMaybeNamedFunctionParametersVariadic(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TraitObjectTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public typeParamBounds(): TypeParamBoundsContext {
		return this.getTypedRuleContext(TypeParamBoundsContext, 0) as TypeParamBoundsContext;
	}
	public KW_DYN(): TerminalNode {
		return this.getToken(RustParser.KW_DYN, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_traitObjectType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTraitObjectType) {
			return visitor.visitTraitObjectType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TraitObjectTypeOneBoundContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public traitBound(): TraitBoundContext {
		return this.getTypedRuleContext(TraitBoundContext, 0) as TraitBoundContext;
	}
	public KW_DYN(): TerminalNode {
		return this.getToken(RustParser.KW_DYN, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_traitObjectTypeOneBound;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTraitObjectTypeOneBound) {
			return visitor.visitTraitObjectTypeOneBound(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ImplTraitTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_IMPL(): TerminalNode {
		return this.getToken(RustParser.KW_IMPL, 0);
	}
	public typeParamBounds(): TypeParamBoundsContext {
		return this.getTypedRuleContext(TypeParamBoundsContext, 0) as TypeParamBoundsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_implTraitType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitImplTraitType) {
			return visitor.visitImplTraitType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ImplTraitTypeOneBoundContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_IMPL(): TerminalNode {
		return this.getToken(RustParser.KW_IMPL, 0);
	}
	public traitBound(): TraitBoundContext {
		return this.getTypedRuleContext(TraitBoundContext, 0) as TraitBoundContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_implTraitTypeOneBound;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitImplTraitTypeOneBound) {
			return visitor.visitImplTraitTypeOneBound(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class InferredTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public UNDERSCORE(): TerminalNode {
		return this.getToken(RustParser.UNDERSCORE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_inferredType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitInferredType) {
			return visitor.visitInferredType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TypeParamBoundsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public typeParamBound_list(): TypeParamBoundContext[] {
		return this.getTypedRuleContexts(TypeParamBoundContext) as TypeParamBoundContext[];
	}
	public typeParamBound(i: number): TypeParamBoundContext {
		return this.getTypedRuleContext(TypeParamBoundContext, i) as TypeParamBoundContext;
	}
	public PLUS_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.PLUS);
	}
	public PLUS(i: number): TerminalNode {
		return this.getToken(RustParser.PLUS, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_typeParamBounds;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTypeParamBounds) {
			return visitor.visitTypeParamBounds(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TypeParamBoundContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public lifetime(): LifetimeContext {
		return this.getTypedRuleContext(LifetimeContext, 0) as LifetimeContext;
	}
	public traitBound(): TraitBoundContext {
		return this.getTypedRuleContext(TraitBoundContext, 0) as TraitBoundContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_typeParamBound;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTypeParamBound) {
			return visitor.visitTypeParamBound(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TraitBoundContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public typePath(): TypePathContext {
		return this.getTypedRuleContext(TypePathContext, 0) as TypePathContext;
	}
	public QUESTION(): TerminalNode {
		return this.getToken(RustParser.QUESTION, 0);
	}
	public forLifetimes(): ForLifetimesContext {
		return this.getTypedRuleContext(ForLifetimesContext, 0) as ForLifetimesContext;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_traitBound;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTraitBound) {
			return visitor.visitTraitBound(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class LifetimeBoundsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public lifetime_list(): LifetimeContext[] {
		return this.getTypedRuleContexts(LifetimeContext) as LifetimeContext[];
	}
	public lifetime(i: number): LifetimeContext {
		return this.getTypedRuleContext(LifetimeContext, i) as LifetimeContext;
	}
	public PLUS_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.PLUS);
	}
	public PLUS(i: number): TerminalNode {
		return this.getToken(RustParser.PLUS, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_lifetimeBounds;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitLifetimeBounds) {
			return visitor.visitLifetimeBounds(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class LifetimeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LIFETIME_OR_LABEL(): TerminalNode {
		return this.getToken(RustParser.LIFETIME_OR_LABEL, 0);
	}
	public KW_STATICLIFETIME(): TerminalNode {
		return this.getToken(RustParser.KW_STATICLIFETIME, 0);
	}
	public KW_UNDERLINELIFETIME(): TerminalNode {
		return this.getToken(RustParser.KW_UNDERLINELIFETIME, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_lifetime;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitLifetime) {
			return visitor.visitLifetime(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class SimplePathContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public simplePathSegment_list(): SimplePathSegmentContext[] {
		return this.getTypedRuleContexts(SimplePathSegmentContext) as SimplePathSegmentContext[];
	}
	public simplePathSegment(i: number): SimplePathSegmentContext {
		return this.getTypedRuleContext(SimplePathSegmentContext, i) as SimplePathSegmentContext;
	}
	public PATHSEP_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.PATHSEP);
	}
	public PATHSEP(i: number): TerminalNode {
		return this.getToken(RustParser.PATHSEP, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_simplePath;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitSimplePath) {
			return visitor.visitSimplePath(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class SimplePathSegmentContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public KW_SUPER(): TerminalNode {
		return this.getToken(RustParser.KW_SUPER, 0);
	}
	public KW_SELFVALUE(): TerminalNode {
		return this.getToken(RustParser.KW_SELFVALUE, 0);
	}
	public KW_CRATE(): TerminalNode {
		return this.getToken(RustParser.KW_CRATE, 0);
	}
	public KW_DOLLARCRATE(): TerminalNode {
		return this.getToken(RustParser.KW_DOLLARCRATE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_simplePathSegment;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitSimplePathSegment) {
			return visitor.visitSimplePathSegment(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class PathInExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pathExprSegment_list(): PathExprSegmentContext[] {
		return this.getTypedRuleContexts(PathExprSegmentContext) as PathExprSegmentContext[];
	}
	public pathExprSegment(i: number): PathExprSegmentContext {
		return this.getTypedRuleContext(PathExprSegmentContext, i) as PathExprSegmentContext;
	}
	public PATHSEP_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.PATHSEP);
	}
	public PATHSEP(i: number): TerminalNode {
		return this.getToken(RustParser.PATHSEP, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_pathInExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitPathInExpression) {
			return visitor.visitPathInExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class PathExprSegmentContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pathIdentSegment(): PathIdentSegmentContext {
		return this.getTypedRuleContext(PathIdentSegmentContext, 0) as PathIdentSegmentContext;
	}
	public PATHSEP(): TerminalNode {
		return this.getToken(RustParser.PATHSEP, 0);
	}
	public genericArgs(): GenericArgsContext {
		return this.getTypedRuleContext(GenericArgsContext, 0) as GenericArgsContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_pathExprSegment;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitPathExprSegment) {
			return visitor.visitPathExprSegment(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class PathIdentSegmentContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public KW_SUPER(): TerminalNode {
		return this.getToken(RustParser.KW_SUPER, 0);
	}
	public KW_SELFVALUE(): TerminalNode {
		return this.getToken(RustParser.KW_SELFVALUE, 0);
	}
	public KW_SELFTYPE(): TerminalNode {
		return this.getToken(RustParser.KW_SELFTYPE, 0);
	}
	public KW_CRATE(): TerminalNode {
		return this.getToken(RustParser.KW_CRATE, 0);
	}
	public KW_DOLLARCRATE(): TerminalNode {
		return this.getToken(RustParser.KW_DOLLARCRATE, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_pathIdentSegment;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitPathIdentSegment) {
			return visitor.visitPathIdentSegment(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class GenericArgsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LT(): TerminalNode {
		return this.getToken(RustParser.LT, 0);
	}
	public GT(): TerminalNode {
		return this.getToken(RustParser.GT, 0);
	}
	public genericArgsLifetimes(): GenericArgsLifetimesContext {
		return this.getTypedRuleContext(GenericArgsLifetimesContext, 0) as GenericArgsLifetimesContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
	public genericArgsTypes(): GenericArgsTypesContext {
		return this.getTypedRuleContext(GenericArgsTypesContext, 0) as GenericArgsTypesContext;
	}
	public genericArgsBindings(): GenericArgsBindingsContext {
		return this.getTypedRuleContext(GenericArgsBindingsContext, 0) as GenericArgsBindingsContext;
	}
	public genericArg_list(): GenericArgContext[] {
		return this.getTypedRuleContexts(GenericArgContext) as GenericArgContext[];
	}
	public genericArg(i: number): GenericArgContext {
		return this.getTypedRuleContext(GenericArgContext, i) as GenericArgContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_genericArgs;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitGenericArgs) {
			return visitor.visitGenericArgs(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class GenericArgContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public lifetime(): LifetimeContext {
		return this.getTypedRuleContext(LifetimeContext, 0) as LifetimeContext;
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public genericArgsConst(): GenericArgsConstContext {
		return this.getTypedRuleContext(GenericArgsConstContext, 0) as GenericArgsConstContext;
	}
	public genericArgsBinding(): GenericArgsBindingContext {
		return this.getTypedRuleContext(GenericArgsBindingContext, 0) as GenericArgsBindingContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_genericArg;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitGenericArg) {
			return visitor.visitGenericArg(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class GenericArgsConstContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public blockExpression(): BlockExpressionContext {
		return this.getTypedRuleContext(BlockExpressionContext, 0) as BlockExpressionContext;
	}
	public literalExpression(): LiteralExpressionContext {
		return this.getTypedRuleContext(LiteralExpressionContext, 0) as LiteralExpressionContext;
	}
	public MINUS(): TerminalNode {
		return this.getToken(RustParser.MINUS, 0);
	}
	public simplePathSegment(): SimplePathSegmentContext {
		return this.getTypedRuleContext(SimplePathSegmentContext, 0) as SimplePathSegmentContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_genericArgsConst;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitGenericArgsConst) {
			return visitor.visitGenericArgsConst(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class GenericArgsLifetimesContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public lifetime_list(): LifetimeContext[] {
		return this.getTypedRuleContexts(LifetimeContext) as LifetimeContext[];
	}
	public lifetime(i: number): LifetimeContext {
		return this.getTypedRuleContext(LifetimeContext, i) as LifetimeContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_genericArgsLifetimes;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitGenericArgsLifetimes) {
			return visitor.visitGenericArgsLifetimes(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class GenericArgsTypesContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public type__list(): Type_Context[] {
		return this.getTypedRuleContexts(Type_Context) as Type_Context[];
	}
	public type_(i: number): Type_Context {
		return this.getTypedRuleContext(Type_Context, i) as Type_Context;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_genericArgsTypes;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitGenericArgsTypes) {
			return visitor.visitGenericArgsTypes(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class GenericArgsBindingsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public genericArgsBinding_list(): GenericArgsBindingContext[] {
		return this.getTypedRuleContexts(GenericArgsBindingContext) as GenericArgsBindingContext[];
	}
	public genericArgsBinding(i: number): GenericArgsBindingContext {
		return this.getTypedRuleContext(GenericArgsBindingContext, i) as GenericArgsBindingContext;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_genericArgsBindings;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitGenericArgsBindings) {
			return visitor.visitGenericArgsBindings(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class GenericArgsBindingContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public EQ(): TerminalNode {
		return this.getToken(RustParser.EQ, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_genericArgsBinding;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitGenericArgsBinding) {
			return visitor.visitGenericArgsBinding(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class QualifiedPathInExpressionContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public qualifiedPathType(): QualifiedPathTypeContext {
		return this.getTypedRuleContext(QualifiedPathTypeContext, 0) as QualifiedPathTypeContext;
	}
	public PATHSEP_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.PATHSEP);
	}
	public PATHSEP(i: number): TerminalNode {
		return this.getToken(RustParser.PATHSEP, i);
	}
	public pathExprSegment_list(): PathExprSegmentContext[] {
		return this.getTypedRuleContexts(PathExprSegmentContext) as PathExprSegmentContext[];
	}
	public pathExprSegment(i: number): PathExprSegmentContext {
		return this.getTypedRuleContext(PathExprSegmentContext, i) as PathExprSegmentContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_qualifiedPathInExpression;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitQualifiedPathInExpression) {
			return visitor.visitQualifiedPathInExpression(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class QualifiedPathTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LT(): TerminalNode {
		return this.getToken(RustParser.LT, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
	public GT(): TerminalNode {
		return this.getToken(RustParser.GT, 0);
	}
	public KW_AS(): TerminalNode {
		return this.getToken(RustParser.KW_AS, 0);
	}
	public typePath(): TypePathContext {
		return this.getTypedRuleContext(TypePathContext, 0) as TypePathContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_qualifiedPathType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitQualifiedPathType) {
			return visitor.visitQualifiedPathType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class QualifiedPathInTypeContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public qualifiedPathType(): QualifiedPathTypeContext {
		return this.getTypedRuleContext(QualifiedPathTypeContext, 0) as QualifiedPathTypeContext;
	}
	public PATHSEP_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.PATHSEP);
	}
	public PATHSEP(i: number): TerminalNode {
		return this.getToken(RustParser.PATHSEP, i);
	}
	public typePathSegment_list(): TypePathSegmentContext[] {
		return this.getTypedRuleContexts(TypePathSegmentContext) as TypePathSegmentContext[];
	}
	public typePathSegment(i: number): TypePathSegmentContext {
		return this.getTypedRuleContext(TypePathSegmentContext, i) as TypePathSegmentContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_qualifiedPathInType;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitQualifiedPathInType) {
			return visitor.visitQualifiedPathInType(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TypePathContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public typePathSegment_list(): TypePathSegmentContext[] {
		return this.getTypedRuleContexts(TypePathSegmentContext) as TypePathSegmentContext[];
	}
	public typePathSegment(i: number): TypePathSegmentContext {
		return this.getTypedRuleContext(TypePathSegmentContext, i) as TypePathSegmentContext;
	}
	public PATHSEP_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.PATHSEP);
	}
	public PATHSEP(i: number): TerminalNode {
		return this.getToken(RustParser.PATHSEP, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_typePath;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTypePath) {
			return visitor.visitTypePath(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TypePathSegmentContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public pathIdentSegment(): PathIdentSegmentContext {
		return this.getTypedRuleContext(PathIdentSegmentContext, 0) as PathIdentSegmentContext;
	}
	public PATHSEP(): TerminalNode {
		return this.getToken(RustParser.PATHSEP, 0);
	}
	public genericArgs(): GenericArgsContext {
		return this.getTypedRuleContext(GenericArgsContext, 0) as GenericArgsContext;
	}
	public typePathFn(): TypePathFnContext {
		return this.getTypedRuleContext(TypePathFnContext, 0) as TypePathFnContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_typePathSegment;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTypePathSegment) {
			return visitor.visitTypePathSegment(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TypePathFnContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public typePathInputs(): TypePathInputsContext {
		return this.getTypedRuleContext(TypePathInputsContext, 0) as TypePathInputsContext;
	}
	public RARROW(): TerminalNode {
		return this.getToken(RustParser.RARROW, 0);
	}
	public type_(): Type_Context {
		return this.getTypedRuleContext(Type_Context, 0) as Type_Context;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_typePathFn;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTypePathFn) {
			return visitor.visitTypePathFn(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class TypePathInputsContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public type__list(): Type_Context[] {
		return this.getTypedRuleContexts(Type_Context) as Type_Context[];
	}
	public type_(i: number): Type_Context {
		return this.getTypedRuleContext(Type_Context, i) as Type_Context;
	}
	public COMMA_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.COMMA);
	}
	public COMMA(i: number): TerminalNode {
		return this.getToken(RustParser.COMMA, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_typePathInputs;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitTypePathInputs) {
			return visitor.visitTypePathInputs(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class VisibilityContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_PUB(): TerminalNode {
		return this.getToken(RustParser.KW_PUB, 0);
	}
	public LPAREN(): TerminalNode {
		return this.getToken(RustParser.LPAREN, 0);
	}
	public RPAREN(): TerminalNode {
		return this.getToken(RustParser.RPAREN, 0);
	}
	public KW_CRATE(): TerminalNode {
		return this.getToken(RustParser.KW_CRATE, 0);
	}
	public KW_SELFVALUE(): TerminalNode {
		return this.getToken(RustParser.KW_SELFVALUE, 0);
	}
	public KW_SUPER(): TerminalNode {
		return this.getToken(RustParser.KW_SUPER, 0);
	}
	public KW_IN(): TerminalNode {
		return this.getToken(RustParser.KW_IN, 0);
	}
	public simplePath(): SimplePathContext {
		return this.getTypedRuleContext(SimplePathContext, 0) as SimplePathContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_visibility;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitVisibility) {
			return visitor.visitVisibility(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class IdentifierContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public NON_KEYWORD_IDENTIFIER(): TerminalNode {
		return this.getToken(RustParser.NON_KEYWORD_IDENTIFIER, 0);
	}
	public RAW_IDENTIFIER(): TerminalNode {
		return this.getToken(RustParser.RAW_IDENTIFIER, 0);
	}
	public KW_MACRORULES(): TerminalNode {
		return this.getToken(RustParser.KW_MACRORULES, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_identifier;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitIdentifier) {
			return visitor.visitIdentifier(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class KeywordContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public KW_AS(): TerminalNode {
		return this.getToken(RustParser.KW_AS, 0);
	}
	public KW_BREAK(): TerminalNode {
		return this.getToken(RustParser.KW_BREAK, 0);
	}
	public KW_CONST(): TerminalNode {
		return this.getToken(RustParser.KW_CONST, 0);
	}
	public KW_CONTINUE(): TerminalNode {
		return this.getToken(RustParser.KW_CONTINUE, 0);
	}
	public KW_CRATE(): TerminalNode {
		return this.getToken(RustParser.KW_CRATE, 0);
	}
	public KW_ELSE(): TerminalNode {
		return this.getToken(RustParser.KW_ELSE, 0);
	}
	public KW_ENUM(): TerminalNode {
		return this.getToken(RustParser.KW_ENUM, 0);
	}
	public KW_EXTERN(): TerminalNode {
		return this.getToken(RustParser.KW_EXTERN, 0);
	}
	public KW_FALSE(): TerminalNode {
		return this.getToken(RustParser.KW_FALSE, 0);
	}
	public KW_FN(): TerminalNode {
		return this.getToken(RustParser.KW_FN, 0);
	}
	public KW_FOR(): TerminalNode {
		return this.getToken(RustParser.KW_FOR, 0);
	}
	public KW_IF(): TerminalNode {
		return this.getToken(RustParser.KW_IF, 0);
	}
	public KW_IMPL(): TerminalNode {
		return this.getToken(RustParser.KW_IMPL, 0);
	}
	public KW_IN(): TerminalNode {
		return this.getToken(RustParser.KW_IN, 0);
	}
	public KW_LET(): TerminalNode {
		return this.getToken(RustParser.KW_LET, 0);
	}
	public KW_LOOP(): TerminalNode {
		return this.getToken(RustParser.KW_LOOP, 0);
	}
	public KW_MATCH(): TerminalNode {
		return this.getToken(RustParser.KW_MATCH, 0);
	}
	public KW_MOD(): TerminalNode {
		return this.getToken(RustParser.KW_MOD, 0);
	}
	public KW_MOVE(): TerminalNode {
		return this.getToken(RustParser.KW_MOVE, 0);
	}
	public KW_MUT(): TerminalNode {
		return this.getToken(RustParser.KW_MUT, 0);
	}
	public KW_PUB(): TerminalNode {
		return this.getToken(RustParser.KW_PUB, 0);
	}
	public KW_REF(): TerminalNode {
		return this.getToken(RustParser.KW_REF, 0);
	}
	public KW_RETURN(): TerminalNode {
		return this.getToken(RustParser.KW_RETURN, 0);
	}
	public KW_SELFVALUE(): TerminalNode {
		return this.getToken(RustParser.KW_SELFVALUE, 0);
	}
	public KW_SELFTYPE(): TerminalNode {
		return this.getToken(RustParser.KW_SELFTYPE, 0);
	}
	public KW_STATIC(): TerminalNode {
		return this.getToken(RustParser.KW_STATIC, 0);
	}
	public KW_STRUCT(): TerminalNode {
		return this.getToken(RustParser.KW_STRUCT, 0);
	}
	public KW_SUPER(): TerminalNode {
		return this.getToken(RustParser.KW_SUPER, 0);
	}
	public KW_TRAIT(): TerminalNode {
		return this.getToken(RustParser.KW_TRAIT, 0);
	}
	public KW_TRUE(): TerminalNode {
		return this.getToken(RustParser.KW_TRUE, 0);
	}
	public KW_TYPE(): TerminalNode {
		return this.getToken(RustParser.KW_TYPE, 0);
	}
	public KW_UNSAFE(): TerminalNode {
		return this.getToken(RustParser.KW_UNSAFE, 0);
	}
	public KW_USE(): TerminalNode {
		return this.getToken(RustParser.KW_USE, 0);
	}
	public KW_WHERE(): TerminalNode {
		return this.getToken(RustParser.KW_WHERE, 0);
	}
	public KW_WHILE(): TerminalNode {
		return this.getToken(RustParser.KW_WHILE, 0);
	}
	public KW_ASYNC(): TerminalNode {
		return this.getToken(RustParser.KW_ASYNC, 0);
	}
	public KW_AWAIT(): TerminalNode {
		return this.getToken(RustParser.KW_AWAIT, 0);
	}
	public KW_DYN(): TerminalNode {
		return this.getToken(RustParser.KW_DYN, 0);
	}
	public KW_ABSTRACT(): TerminalNode {
		return this.getToken(RustParser.KW_ABSTRACT, 0);
	}
	public KW_BECOME(): TerminalNode {
		return this.getToken(RustParser.KW_BECOME, 0);
	}
	public KW_BOX(): TerminalNode {
		return this.getToken(RustParser.KW_BOX, 0);
	}
	public KW_DO(): TerminalNode {
		return this.getToken(RustParser.KW_DO, 0);
	}
	public KW_FINAL(): TerminalNode {
		return this.getToken(RustParser.KW_FINAL, 0);
	}
	public KW_MACRO(): TerminalNode {
		return this.getToken(RustParser.KW_MACRO, 0);
	}
	public KW_OVERRIDE(): TerminalNode {
		return this.getToken(RustParser.KW_OVERRIDE, 0);
	}
	public KW_PRIV(): TerminalNode {
		return this.getToken(RustParser.KW_PRIV, 0);
	}
	public KW_TYPEOF(): TerminalNode {
		return this.getToken(RustParser.KW_TYPEOF, 0);
	}
	public KW_UNSIZED(): TerminalNode {
		return this.getToken(RustParser.KW_UNSIZED, 0);
	}
	public KW_VIRTUAL(): TerminalNode {
		return this.getToken(RustParser.KW_VIRTUAL, 0);
	}
	public KW_YIELD(): TerminalNode {
		return this.getToken(RustParser.KW_YIELD, 0);
	}
	public KW_TRY(): TerminalNode {
		return this.getToken(RustParser.KW_TRY, 0);
	}
	public KW_UNION(): TerminalNode {
		return this.getToken(RustParser.KW_UNION, 0);
	}
	public KW_STATICLIFETIME(): TerminalNode {
		return this.getToken(RustParser.KW_STATICLIFETIME, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_keyword;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitKeyword) {
			return visitor.visitKeyword(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroIdentifierLikeTokenContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public keyword(): KeywordContext {
		return this.getTypedRuleContext(KeywordContext, 0) as KeywordContext;
	}
	public identifier(): IdentifierContext {
		return this.getTypedRuleContext(IdentifierContext, 0) as IdentifierContext;
	}
	public KW_MACRORULES(): TerminalNode {
		return this.getToken(RustParser.KW_MACRORULES, 0);
	}
	public KW_UNDERLINELIFETIME(): TerminalNode {
		return this.getToken(RustParser.KW_UNDERLINELIFETIME, 0);
	}
	public KW_DOLLARCRATE(): TerminalNode {
		return this.getToken(RustParser.KW_DOLLARCRATE, 0);
	}
	public LIFETIME_OR_LABEL(): TerminalNode {
		return this.getToken(RustParser.LIFETIME_OR_LABEL, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroIdentifierLikeToken;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroIdentifierLikeToken) {
			return visitor.visitMacroIdentifierLikeToken(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroLiteralTokenContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public literalExpression(): LiteralExpressionContext {
		return this.getTypedRuleContext(LiteralExpressionContext, 0) as LiteralExpressionContext;
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroLiteralToken;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroLiteralToken) {
			return visitor.visitMacroLiteralToken(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class MacroPunctuationTokenContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public MINUS(): TerminalNode {
		return this.getToken(RustParser.MINUS, 0);
	}
	public SLASH(): TerminalNode {
		return this.getToken(RustParser.SLASH, 0);
	}
	public PERCENT(): TerminalNode {
		return this.getToken(RustParser.PERCENT, 0);
	}
	public CARET(): TerminalNode {
		return this.getToken(RustParser.CARET, 0);
	}
	public NOT(): TerminalNode {
		return this.getToken(RustParser.NOT, 0);
	}
	public AND(): TerminalNode {
		return this.getToken(RustParser.AND, 0);
	}
	public OR(): TerminalNode {
		return this.getToken(RustParser.OR, 0);
	}
	public ANDAND(): TerminalNode {
		return this.getToken(RustParser.ANDAND, 0);
	}
	public OROR(): TerminalNode {
		return this.getToken(RustParser.OROR, 0);
	}
	public PLUSEQ(): TerminalNode {
		return this.getToken(RustParser.PLUSEQ, 0);
	}
	public MINUSEQ(): TerminalNode {
		return this.getToken(RustParser.MINUSEQ, 0);
	}
	public STAREQ(): TerminalNode {
		return this.getToken(RustParser.STAREQ, 0);
	}
	public SLASHEQ(): TerminalNode {
		return this.getToken(RustParser.SLASHEQ, 0);
	}
	public PERCENTEQ(): TerminalNode {
		return this.getToken(RustParser.PERCENTEQ, 0);
	}
	public CARETEQ(): TerminalNode {
		return this.getToken(RustParser.CARETEQ, 0);
	}
	public ANDEQ(): TerminalNode {
		return this.getToken(RustParser.ANDEQ, 0);
	}
	public OREQ(): TerminalNode {
		return this.getToken(RustParser.OREQ, 0);
	}
	public SHLEQ(): TerminalNode {
		return this.getToken(RustParser.SHLEQ, 0);
	}
	public SHREQ(): TerminalNode {
		return this.getToken(RustParser.SHREQ, 0);
	}
	public EQ(): TerminalNode {
		return this.getToken(RustParser.EQ, 0);
	}
	public EQEQ(): TerminalNode {
		return this.getToken(RustParser.EQEQ, 0);
	}
	public NE(): TerminalNode {
		return this.getToken(RustParser.NE, 0);
	}
	public GT(): TerminalNode {
		return this.getToken(RustParser.GT, 0);
	}
	public LT(): TerminalNode {
		return this.getToken(RustParser.LT, 0);
	}
	public GE(): TerminalNode {
		return this.getToken(RustParser.GE, 0);
	}
	public LE(): TerminalNode {
		return this.getToken(RustParser.LE, 0);
	}
	public AT(): TerminalNode {
		return this.getToken(RustParser.AT, 0);
	}
	public UNDERSCORE(): TerminalNode {
		return this.getToken(RustParser.UNDERSCORE, 0);
	}
	public DOT(): TerminalNode {
		return this.getToken(RustParser.DOT, 0);
	}
	public DOTDOT(): TerminalNode {
		return this.getToken(RustParser.DOTDOT, 0);
	}
	public DOTDOTDOT(): TerminalNode {
		return this.getToken(RustParser.DOTDOTDOT, 0);
	}
	public DOTDOTEQ(): TerminalNode {
		return this.getToken(RustParser.DOTDOTEQ, 0);
	}
	public COMMA(): TerminalNode {
		return this.getToken(RustParser.COMMA, 0);
	}
	public SEMI(): TerminalNode {
		return this.getToken(RustParser.SEMI, 0);
	}
	public COLON(): TerminalNode {
		return this.getToken(RustParser.COLON, 0);
	}
	public PATHSEP(): TerminalNode {
		return this.getToken(RustParser.PATHSEP, 0);
	}
	public RARROW(): TerminalNode {
		return this.getToken(RustParser.RARROW, 0);
	}
	public FATARROW(): TerminalNode {
		return this.getToken(RustParser.FATARROW, 0);
	}
	public POUND(): TerminalNode {
		return this.getToken(RustParser.POUND, 0);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_macroPunctuationToken;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitMacroPunctuationToken) {
			return visitor.visitMacroPunctuationToken(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ShlContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public LT_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.LT);
	}
	public LT(i: number): TerminalNode {
		return this.getToken(RustParser.LT, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_shl;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitShl) {
			return visitor.visitShl(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


export class ShrContext extends ParserRuleContext {
	constructor(parser?: RustParser, parent?: ParserRuleContext, invokingState?: number) {
		super(parent, invokingState);
    	this.parser = parser;
	}
	public GT_list(): TerminalNode[] {
	    	return this.getTokens(RustParser.GT);
	}
	public GT(i: number): TerminalNode {
		return this.getToken(RustParser.GT, i);
	}
    public get ruleIndex(): number {
    	return RustParser.RULE_shr;
	}
	// @Override
	public accept<Result>(visitor: RustParserVisitor<Result>): Result {
		if (visitor.visitShr) {
			return visitor.visitShr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}
