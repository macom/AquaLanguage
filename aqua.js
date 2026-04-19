/**
 * Aqua脚本语言 - JavaScript实现
 * 完全基于C++原始源码实现
 * 核心概念：程序由元素组成，元素间用逗号分隔
 * 每个元素存储一个表达式和执行后的值
 */

const AquaRuntime = (function() {
    'use strict';

    const TokenType = {
        ERROR: 'ERROR',
        EOF: 'EOF',
        ID: 'ID',
        INT_VALUE: 'INT_VALUE',
        FLOAT_VALUE: 'FLOAT_VALUE',
        STRING_VALUE: 'STRING_VALUE',
        BOOL_VALUE: 'BOOL_VALUE',
        NULL_VALUE: 'NULL_VALUE',
        PLUS: 'PLUS',
        MINUS: 'MINUS',
        MULTIPLY: 'MULTIPLY',
        DIVIDE: 'DIVIDE',
        MOD: 'MOD',
        GT: 'GT',
        LT: 'LT',
        GE: 'GE',
        LE: 'LE',
        EQ: 'EQ',
        NE: 'NE',
        AND: 'AND',
        OR: 'OR',
        NOT: 'NOT',
        ASSIGN: 'ASSIGN',
        QUESTION: 'QUESTION',
        COLON: 'COLON',
        DOUBLE_QUESTION: 'DOUBLE_QUESTION',
        LPAREN: 'LPAREN',
        RPAREN: 'RPAREN',
        LBRACKET: 'LBRACKET',
        RBRACKET: 'RBRACKET',
        LBRACE: 'LBRACE',
        RBRACE: 'RBRACE',
        COMMA: 'COMMA',
        DOT: 'DOT',
        LARROW: 'LARROW',
        RETURN: 'RETURN',
        YIELD: 'YIELD',
        SKIP: 'SKIP',
        GOTO: 'GOTO',
        SELF: 'SELF',
        SELFCOPY: 'SELFCOPY',
        VAR_DEF: 'VAR_DEF'
    };

    class Token {
        constructor(type, value = null, line = 0, column = 0) {
            this.type = type;
            this.value = value;
            this.line = line;
            this.column = column;
        }
    }

    class Lexer {
        constructor(source) {
            this.source = source;
            this.pos = 0;
            this.line = 1;
            this.column = 1;
            this.tokens = [];
        }
        
        peek(offset = 0) {
            const p = this.pos + offset;
            return p < this.source.length ? this.source[p] : '\0';
        }
        
        advance() {
            const ch = this.peek();
            this.pos++;
            if (ch === '\n') {
                this.line++;
                this.column = 1;
            } else {
                this.column++;
            }
            return ch;
        }
        
        skipWhitespace() {
            while (this.pos < this.source.length) {
                const ch = this.peek();
                if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
                    this.advance();
                } else if (ch === '/' && this.peek(1) === '/') {
                    while (this.pos < this.source.length && this.peek() !== '\n') {
                        this.advance();
                    }
                } else {
                    break;
                }
            }
        }
        
        readNumber() {
            const startLine = this.line;
            const startColumn = this.column;
            let num = '';
            let isFloat = false;
            while (this.pos < this.source.length) {
                const ch = this.peek();
                if (ch >= '0' && ch <= '9') {
                    num += ch;
                    this.advance();
                } else if (ch === '.' && !isFloat) {
                    num += ch;
                    isFloat = true;
                    this.advance();
                } else {
                    break;
                }
            }
            if (isFloat) {
                return new Token(TokenType.FLOAT_VALUE, parseFloat(num), startLine, startColumn);
            }
            return new Token(TokenType.INT_VALUE, parseInt(num), startLine, startColumn);
        }
        
        readString() {
            const startLine = this.line;
            const startColumn = this.column;
            this.advance();
            let str = '';
            while (this.pos < this.source.length) {
                const ch = this.advance();
                if (ch === '"') {
                    break;
                }
                if (ch === '\\') {
                    const next = this.advance();
                    switch (next) {
                        case 'n': str += '\n'; break;
                        case 't': str += '\t'; break;
                        case 'r': str += '\r'; break;
                        case '\\': str += '\\'; break;
                        case '"': str += '"'; break;
                        case "'": str += '"'; break;
                        default: str += next;
                    }
                } else if (ch === "'") {
                    str += '"';
                } else {
                    str += ch;
                }
            }
            return new Token(TokenType.STRING_VALUE, str, startLine, startColumn);
        }
        
        readIdentifier() {
            const startLine = this.line;
            const startColumn = this.column;
            let id = '';
            while (this.pos < this.source.length) {
                const ch = this.peek();
                if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_' || (ch >= '0' && ch <= '9')) {
                    id += ch;
                    this.advance();
                } else {
                    break;
                }
            }
            const keywords = {
                'true': TokenType.BOOL_VALUE,
                'false': TokenType.BOOL_VALUE,
                'null': TokenType.NULL_VALUE,
                'return': TokenType.RETURN,
                'yield': TokenType.YIELD,
                'self': TokenType.SELF,
                'selfcopy': TokenType.SELFCOPY,
                'skip': TokenType.SKIP,
                'goto': TokenType.GOTO
            };
            if (keywords[id]) {
                if (id === 'true') return new Token(keywords[id], true, startLine, startColumn);
                if (id === 'false') return new Token(keywords[id], false, startLine, startColumn);
                return new Token(keywords[id], id, startLine, startColumn);
            }
            return new Token(TokenType.ID, id, startLine, startColumn);
        }
        
        tokenize() {
            while (this.pos < this.source.length) {
                this.skipWhitespace();
                if (this.pos >= this.source.length) break;
                const startLine = this.line;
                const startColumn = this.column;
                const ch = this.peek();
                
                if (ch >= '0' && ch <= '9') {
                    this.tokens.push(this.readNumber());
                } else if (ch === '"') {
                    this.tokens.push(this.readString());
                } else if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_') {
                    this.tokens.push(this.readIdentifier());
                } else {
                    switch (ch) {
                        case '+':
                            this.advance();
                            this.tokens.push(new Token(TokenType.PLUS, '+', startLine, startColumn));
                            break;
                        case '-':
                            this.advance();
                            if (this.peek() === '>') {
                                this.advance();
                                this.tokens.push(new Token(TokenType.LARROW, '<-', startLine, startColumn));
                            } else {
                                this.tokens.push(new Token(TokenType.MINUS, '-', startLine, startColumn));
                            }
                            break;
                        case '*':
                            this.advance();
                            this.tokens.push(new Token(TokenType.MULTIPLY, '*', startLine, startColumn));
                            break;
                        case '/':
                            this.advance();
                            this.tokens.push(new Token(TokenType.DIVIDE, '/', startLine, startColumn));
                            break;
                        case '%':
                            this.advance();
                            this.tokens.push(new Token(TokenType.MOD, '%', startLine, startColumn));
                            break;
                        case '>':
                            this.advance();
                            if (this.peek() === '=') {
                                this.advance();
                                this.tokens.push(new Token(TokenType.GE, '>=', startLine, startColumn));
                            } else {
                                this.tokens.push(new Token(TokenType.GT, '>', startLine, startColumn));
                            }
                            break;
                        case '<':
                            this.advance();
                            if (this.peek() === '=') {
                                this.advance();
                                this.tokens.push(new Token(TokenType.LE, '<=', startLine, startColumn));
                            } else if (this.peek() === '-') {
                                this.advance();
                                this.tokens.push(new Token(TokenType.LARROW, '<-', startLine, startColumn));
                            } else {
                                this.tokens.push(new Token(TokenType.LT, '<', startLine, startColumn));
                            }
                            break;
                        case '=':
                            this.advance();
                            if (this.peek() === '=') {
                                this.advance();
                                this.tokens.push(new Token(TokenType.EQ, '==', startLine, startColumn));
                            } else {
                                this.tokens.push(new Token(TokenType.ASSIGN, '=', startLine, startColumn));
                            }
                            break;
                        case '!':
                            this.advance();
                            if (this.peek() === '=') {
                                this.advance();
                                this.tokens.push(new Token(TokenType.NE, '!=', startLine, startColumn));
                            } else {
                                this.tokens.push(new Token(TokenType.NOT, '!', startLine, startColumn));
                            }
                            break;
                        case '&':
                            this.advance();
                            if (this.peek() === '&') {
                                this.advance();
                                this.tokens.push(new Token(TokenType.AND, '&&', startLine, startColumn));
                            }
                            break;
                        case '|':
                            this.advance();
                            if (this.peek() === '|') {
                                this.advance();
                                this.tokens.push(new Token(TokenType.OR, '||', startLine, startColumn));
                            }
                            break;
                        case '?':
                            this.advance();
                            if (this.peek() === '?') {
                                this.advance();
                                this.tokens.push(new Token(TokenType.DOUBLE_QUESTION, '??', startLine, startColumn));
                            } else {
                                this.tokens.push(new Token(TokenType.QUESTION, '?', startLine, startColumn));
                            }
                            break;
                        case ':':
                            this.advance();
                            this.tokens.push(new Token(TokenType.COLON, ':', startLine, startColumn));
                            break;
                        case '(':
                            this.advance();
                            this.tokens.push(new Token(TokenType.LPAREN, '(', startLine, startColumn));
                            break;
                        case ')':
                            this.advance();
                            this.tokens.push(new Token(TokenType.RPAREN, ')', startLine, startColumn));
                            break;
                        case '[':
                            this.advance();
                            this.tokens.push(new Token(TokenType.LBRACKET, '[', startLine, startColumn));
                            break;
                        case ']':
                            this.advance();
                            this.tokens.push(new Token(TokenType.RBRACKET, ']', startLine, startColumn));
                            break;
                        case '{':
                            this.advance();
                            this.tokens.push(new Token(TokenType.LBRACE, '{', startLine, startColumn));
                            break;
                        case '}':
                            this.advance();
                            this.tokens.push(new Token(TokenType.RBRACE, '}', startLine, startColumn));
                            break;
                        case ',':
                            this.advance();
                            this.tokens.push(new Token(TokenType.COMMA, ',', startLine, startColumn));
                            break;
                        case '.':
                            this.advance();
                            this.tokens.push(new Token(TokenType.DOT, '.', startLine, startColumn));
                            break;
                        default:
                            throw new Error(`Unknown character '${ch}' at line ${startLine}`);
                    }
                }
            }
            this.tokens.push(new Token(TokenType.EOF, null, this.line, this.column));
            return this.tokens;
        }
    }

    const ASTNodeType = {
        PROGRAM: 'PROGRAM',
        TABLE: 'TABLE',
        ELEMENT: 'ELEMENT',
        ASSIGNMENT: 'ASSIGNMENT',
        INDEX_ASSIGNMENT: 'INDEX_ASSIGNMENT',
        DOT_ASSIGNMENT: 'DOT_ASSIGNMENT',
        RETURN: 'RETURN',
        YIELD: 'YIELD',
        SKIP: 'SKIP',
        GOTO: 'GOTO',
        IDENTIFIER: 'IDENTIFIER',
        LITERAL: 'LITERAL',
        BINARY_OP: 'BINARY_OP',
        UNARY_OP: 'UNARY_OP',
        TERNARY: 'TERNARY',
        LOOP: 'LOOP',
        COVER: 'COVER',
        CALL: 'CALL',
        MEMBER_ACCESS: 'MEMBER_ACCESS',
        INDEX_ACCESS: 'INDEX_ACCESS',
        LAMBDA: 'LAMBDA',
        SELF: 'SELF',
        SELFCOPY: 'SELFCOPY'
    };

    class Parser {
        constructor(tokens) {
            this.tokens = tokens;
            this.pos = 0;
        }
        
        peek(offset = 0) {
            const p = this.pos + offset;
            return p < this.tokens.length ? this.tokens[p] : this.tokens[this.tokens.length - 1];
        }
        
        advance() {
            return this.tokens[this.pos++];
        }
        
        check(type) {
            return this.peek().type === type;
        }
        
        match(type) {
            if (this.check(type)) {
                return this.advance();
            }
            throw new Error(`Expected ${type} at line ${this.peek().line}`);
        }
        
        parse() {
            const elements = [];
            while (!this.check(TokenType.EOF)) {
                const elem = this.parseElement();
                if (elem) {
                    elements.push(elem);
                }
                if (this.check(TokenType.COMMA)) {
                    this.advance();
                }
            }
            return { type: ASTNodeType.TABLE, elements, isAnonymous: true, isTopLevel: true };
        }
        
        parseElement() {
            const name = this.parseElementName();
            const expr = this.parseExpression();
            return { type: ASTNodeType.ELEMENT, name, expr, value: null };
        }
        
        parseElementName() {
            if (this.check(TokenType.ID) && this.peek(1).type === TokenType.COLON) {
                const id = this.advance();
                this.advance();
                return id.value;
            }
            return null;
        }
        
        parseExpression() {
            return this.parseLoop();
        }
        
        parseLoop() {
            const condition = this.parseAssignment();
            if (this.check(TokenType.DOUBLE_QUESTION)) {
                this.advance();
                const iterExpr = this.parseLoop();
                this.match(TokenType.COLON);
                const loopExpr = this.parseLoop();
                return { type: ASTNodeType.LOOP, condition, iterExpr, loopExpr };
            }
            return condition;
        }
        
        parseAssignment() {
            const left = this.parseTernary();
            if (this.check(TokenType.ASSIGN)) {
                this.advance();
                const value = this.parseAssignment();
                if (left.type === ASTNodeType.MEMBER_ACCESS) {
                    return { type: ASTNodeType.DOT_ASSIGNMENT, object: left.object, property: left.property, value };
                } else if (left.type === ASTNodeType.INDEX_ACCESS) {
                    return { type: ASTNodeType.INDEX_ASSIGNMENT, object: left.object, index: left.index, value };
                } else if (left.type === ASTNodeType.IDENTIFIER) {
                    return { type: ASTNodeType.ASSIGNMENT, name: left.name, value };
                }
                return { type: ASTNodeType.ASSIGNMENT, left, value };
            }
            return left;
        }
        
        parseTernary() {
            const condition = this.parseOr();
            if (this.check(TokenType.QUESTION)) {
                this.advance();
                const consequent = this.parseOr();
                this.match(TokenType.COLON);
                const alternate = this.parseOr();
                return { type: ASTNodeType.TERNARY, condition, consequent, alternate };
            }
            return condition;
        }
        
        parseOr() {
            let left = this.parseAnd();
            while (this.check(TokenType.OR)) {
                this.advance();
                const right = this.parseAnd();
                left = { type: ASTNodeType.BINARY_OP, operator: '||', left, right };
            }
            return left;
        }
        
        parseAnd() {
            let left = this.parseEquality();
            while (this.check(TokenType.AND)) {
                this.advance();
                const right = this.parseEquality();
                left = { type: ASTNodeType.BINARY_OP, operator: '&&', left, right };
            }
            return left;
        }
        
        parseEquality() {
            let left = this.parseComparison();
            while (this.check(TokenType.EQ) || this.check(TokenType.NE)) {
                const op = this.advance();
                const right = this.parseComparison();
                left = { type: ASTNodeType.BINARY_OP, operator: op.value, left, right };
            }
            return left;
        }
        
        parseComparison() {
            let left = this.parseAdditive();
            while (this.check(TokenType.GT) || this.check(TokenType.LT) || 
                   this.check(TokenType.GE) || this.check(TokenType.LE)) {
                const op = this.advance();
                const right = this.parseAdditive();
                left = { type: ASTNodeType.BINARY_OP, operator: op.value, left, right };
            }
            return left;
        }
        
        parseAdditive() {
            let left = this.parseMultiplicative();
            while (this.check(TokenType.PLUS) || this.check(TokenType.MINUS)) {
                const op = this.advance();
                const right = this.parseMultiplicative();
                left = { type: ASTNodeType.BINARY_OP, operator: op.value, left, right };
            }
            return left;
        }
        
        parseMultiplicative() {
            let left = this.parseCover();
            while (this.check(TokenType.MULTIPLY) || this.check(TokenType.DIVIDE) || 
                   this.check(TokenType.MOD)) {
                const op = this.advance();
                const right = this.parseCover();
                left = { type: ASTNodeType.BINARY_OP, operator: op.value, left, right };
            }
            return left;
        }
        
        parseCover() {
            let left = this.parseUnary();
            while (this.check(TokenType.LARROW)) {
                this.advance();
                const right = this.parseUnary();
                left = { type: ASTNodeType.COVER, left, right };
            }
            return left;
        }
        
        parseUnary() {
            if (this.check(TokenType.MINUS)) {
                this.advance();
                const operand = this.parseUnary();
                return { type: ASTNodeType.UNARY_OP, operator: '-', operand };
            }
            if (this.check(TokenType.NOT)) {
                this.advance();
                const operand = this.parseUnary();
                return { type: ASTNodeType.UNARY_OP, operator: '!', operand };
            }
            return this.parseCallAndMember();
        }
        
        parseCallAndMember() {
            let expr = this.parsePrimary();
            while (true) {
                if (this.check(TokenType.LPAREN)) {
                    expr = this.parseCall(expr);
                } else if (this.check(TokenType.DOT)) {
                    this.advance();
                    const property = this.match(TokenType.ID);
                    expr = { type: ASTNodeType.MEMBER_ACCESS, object: expr, property: property.value };
                } else if (this.check(TokenType.LBRACKET)) {
                    this.advance();
                    const index = this.parseExpression();
                    this.match(TokenType.RBRACKET);
                    expr = { type: ASTNodeType.INDEX_ACCESS, object: expr, index };
                } else {
                    break;
                }
            }
            return expr;
        }
        
        parseCall(callee) {
            this.match(TokenType.LPAREN);
            const args = [];
            if (!this.check(TokenType.RPAREN)) {
                do {
                    args.push(this.parseExpression());
                    if (this.check(TokenType.COMMA)) {
                        this.advance();
                        if (this.check(TokenType.RPAREN)) {
                            break;
                        }
                    } else {
                        break;
                    }
                } while (true);
            }
            this.match(TokenType.RPAREN);
            return { type: ASTNodeType.CALL, callee, arguments: args };
        }
        
        parsePrimary() {
            if (this.check(TokenType.INT_VALUE) || this.check(TokenType.FLOAT_VALUE) || 
                this.check(TokenType.STRING_VALUE) || this.check(TokenType.BOOL_VALUE) || 
                this.check(TokenType.NULL_VALUE)) {
                const token = this.advance();
                return { type: ASTNodeType.LITERAL, value: token.value, valueType: token.type };
            }
            
            if (this.check(TokenType.ID)) {
                const token = this.advance();
                return { type: ASTNodeType.IDENTIFIER, name: token.value };
            }
            
            if (this.check(TokenType.SELF)) {
                this.advance();
                return { type: ASTNodeType.SELF };
            }
            
            if (this.check(TokenType.SELFCOPY)) {
                this.advance();
                return { type: ASTNodeType.SELFCOPY };
            }
            
            if (this.check(TokenType.RETURN)) {
                return this.parseReturn();
            }
            
            if (this.check(TokenType.YIELD)) {
                return this.parseYield();
            }
            
            if (this.check(TokenType.SKIP)) {
                this.advance();
                return { type: ASTNodeType.SKIP };
            }
            
            if (this.check(TokenType.GOTO)) {
                this.advance();
                const target = this.match(TokenType.ID);
                return { type: ASTNodeType.GOTO, target: target.value };
            }
            
            if (this.check(TokenType.LPAREN)) {
                this.advance();
                const expr = this.parseExpression();
                this.match(TokenType.RPAREN);
                return expr;
            }
            
            if (this.check(TokenType.LBRACKET)) {
                return this.parseLambda();
            }
            
            if (this.check(TokenType.LBRACE)) {
                return this.parseTable();
            }
            
            throw new Error(`Unexpected token ${this.peek().type} at line ${this.peek().line}`);
        }
        
        parseReturn() {
            this.match(TokenType.RETURN);
            let value = null;
            if (!this.check(TokenType.RBRACE) && !this.check(TokenType.EOF) && !this.check(TokenType.COMMA)) {
                value = this.parseExpression();
            }
            return { type: ASTNodeType.RETURN, value };
        }
        
        parseYield() {
            this.match(TokenType.YIELD);
            let value = null;
            if (!this.check(TokenType.RBRACE) && !this.check(TokenType.EOF) && !this.check(TokenType.COMMA)) {
                value = this.parseExpression();
            }
            return { type: ASTNodeType.YIELD, value };
        }
        
        parseLambda() {
            this.match(TokenType.LBRACKET);
            const refs = [];
            if (!this.check(TokenType.RBRACKET)) {
                do {
                    if (this.check(TokenType.ID)) {
                        const ref = this.advance();
                        refs.push(ref.value);
                    }
                    if (this.check(TokenType.COMMA)) {
                        this.advance();
                        if (this.check(TokenType.RBRACKET)) {
                            break;
                        }
                    } else {
                        break;
                    }
                } while (true);
            }
            this.match(TokenType.RBRACKET);
            this.match(TokenType.LPAREN);
            const params = [];
            if (!this.check(TokenType.RPAREN)) {
                do {
                    if (this.check(TokenType.ID)) {
                        const param = this.advance();
                        params.push(param.value);
                    }
                    if (this.check(TokenType.COMMA)) {
                        this.advance();
                        if (this.check(TokenType.RPAREN)) {
                            break;
                        }
                    } else {
                        break;
                    }
                } while (true);
            }
            this.match(TokenType.RPAREN);
            const body = this.parseTableBody();
            return { type: ASTNodeType.LAMBDA, refs, params, body };
        }
        
        parseTable() {
            const elements = this.parseTableBody();
            return { type: ASTNodeType.TABLE, elements, isAnonymous: true, isNested: true };
        }
        
        parseTableBody() {
            this.match(TokenType.LBRACE);
            const elements = [];
            if (this.check(TokenType.RBRACE)) {
                this.advance();
                return elements;
            }
            do {
                if (this.check(TokenType.COMMA)) {
                    this.advance();
                    continue;
                }
                if (this.check(TokenType.RBRACE)) {
                    break;
                }
                const elem = this.parseElement();
                if (elem) elements.push(elem);
                if (this.check(TokenType.COMMA)) {
                    this.advance();
                }
            } while (!this.check(TokenType.RBRACE) && !this.check(TokenType.EOF));
            this.match(TokenType.RBRACE);
            return elements;
        }
    }

    class AquaValue {
        constructor(type, value) {
            this.type = type;
            this.value = value;
        }
        toString() {
            if (this.type === 'null') return 'null';
            if (this.type === 'string') return this.value;
            if (this.type === 'table') return '[table]';
            if (this.type === 'function') return '[function]';
            if (this.type === 'lambda') {
                if (this.value.isTable) return '[table]';
                return '[lambda]';
            }
            return String(this.value);
        }
    }

    class AquaTable {
        constructor() {
            this.elements = [];
            this.nameToIndex = new Map();
            this.selfValue = new AquaValue('table', this);
            this.resumeIndex = 0;
            this.resumeEnv = null;
            this.isResumable = false;
        }
        
        addElement(name, expr, interpreter, env) {
            const elem = { name, expr, value: new AquaValue('null', null), executed: false };
            this.elements.push(elem);
            if (name !== null) {
                this.nameToIndex.set(name, this.elements.length - 1);
            }
            return elem;
        }
        
        getValue(name) {
            if (typeof name === 'number') {
                if (name >= 0 && name < this.elements.length) {
                    return this.elements[name].value;
                }
                return new AquaValue('null', null);
            }
            if (this.nameToIndex.has(name)) {
                return this.elements[this.nameToIndex.get(name)].value;
            }
            return new AquaValue('null', null);
        }
        
        setValue(name, value) {
            if (typeof name === 'number') {
                if (name >= 0 && name < this.elements.length) {
                    this.elements[name].value = value;
                    return true;
                }
            }
            if (this.nameToIndex.has(name)) {
                this.elements[this.nameToIndex.get(name)].value = value;
                return true;
            }
            return false;
        }
        
        execute(params, args, parentEnv, interpreter) {
            if (this.isExecuted) {
                const copy = new AquaTable();
                copy.elements = this.elements.map(e => ({ ...e, value: new AquaValue('null', null), executed: false }));
                copy.nameToIndex = new Map(this.nameToIndex);
                return copy._execute(params, args, parentEnv, interpreter);
            }
            return this._execute(params, args, parentEnv, interpreter);
        }
        
        _execute(params, args, parentEnv, interpreter) {
            let startIdx = 0;
            let tableEnv = null;
            
            if (this.isResumable && this.resumeIndex > 0) {
                startIdx = this.resumeIndex;
                tableEnv = this.resumeEnv;
                this.resumeIndex = 0;
                this.resumeEnv = null;
            } else {
                tableEnv = new Environment(parentEnv);
                tableEnv.define('self', this.selfValue);
                tableEnv.define('selfcopy', new AquaValue('table', this.clone()));
                
                for (let i = 0; i < params.length; i++) {
                    tableEnv.define(params[i], args[i] || new AquaValue('null', null));
                }
            }
            
            for (let i = startIdx; i < this.elements.length; i++) {
                const elem = this.elements[i];
                if (!elem.executed) {
                    const value = interpreter.execute(elem.expr, tableEnv);
                    elem.value = value;
                    elem.executed = true;
                    if (elem.name !== null) {
                        tableEnv.define(elem.name, value);
                    }
                }
            }
            
            this.isResumable = false;
            this.resumeIndex = 0;
            this.resumeEnv = null;
            return this.selfValue;
        }
        
        yieldAt(index, env, value) {
            this.isResumable = true;
            this.resumeIndex = index + 1;
            this.resumeEnv = env;
            return new YieldException(value);
        }
        
        clone() {
            const copy = new AquaTable();
            copy.elements = this.elements.map(e => ({ ...e, value: e.value, executed: e.executed }));
            copy.nameToIndex = new Map(this.nameToIndex);
            copy.resumeIndex = this.resumeIndex;
            copy.isResumable = this.isResumable;
            return copy;
        }
    }

    class Environment {
        constructor(parent = null) {
            this.parent = parent;
            this.variables = new Map();
            this.capturedRefs = null;
        }
        define(name, value) {
            this.variables.set(name, value);
        }
        get(name) {
            if (this.variables.has(name)) {
                return this.variables.get(name);
            }
            if (this.parent) {
                return this.parent.get(name);
            }
            return new AquaValue('null', null);
        }
        set(name, value) {
            if (this.variables.has(name)) {
                this.variables.set(name, value);
                return true;
            }
            if (this.parent) {
                return this.parent.set(name, value);
            }
            this.variables.set(name, value);
            return true;
        }
    }

    class AquaLambda {
        constructor(refs, params, body, env) {
            this.refs = refs;
            this.params = params;
            this.body = body;
            this.env = env;
        }
    }

    class ReturnException {
        constructor(value) {
            this.value = value;
        }
    }

    class SkipException {}
    class GotoException {
        constructor(target) {
            this.target = target;
        }
    }
    class YieldException {
        constructor(value) {
            this.value = value;
        }
    }

    let currentPrintFunction = function(msg) {
        console.log(msg);
    };

    class Interpreter {
        constructor() {
            this.globalEnv = new Environment();
            this.setupBuiltins();
        }
        
        setupBuiltins() {
            const printFunc = {
                isNative: true,
                call: (args) => {
                    const msg = args[0] ? args[0].toString() : 'undefined';
                    currentPrintFunction(msg);
                    return new AquaValue('null', null);
                }
            };
            this.globalEnv.define('print', new AquaValue('function', printFunc));
            
            const lenFunc = {
                isNative: true,
                call: (args) => {
                    const value = args[0];
                    if (value && value.type === 'string') {
                        return new AquaValue('number', value.value.length);
                    }
                    if (value && value.type === 'lambda' && value.value.table) {
                        return new AquaValue('number', value.value.table.elements.length);
                    }
                    if (value && value.type === 'table') {
                        return new AquaValue('number', value.value.elements.length);
                    }
                    return new AquaValue('number', 0);
                }
            };
            this.globalEnv.define('len', new AquaValue('function', lenFunc));
        }
        
        interpret(ast) {
            if (ast.type === ASTNodeType.TABLE) {
                const table = this.executeTable(ast, this.globalEnv);
                return table;
            }
            return new AquaValue('null', null);
        }
        
        execute(node, env) {
            switch (node.type) {
                case ASTNodeType.TABLE:
                    return this.executeTable(node, env);
                case ASTNodeType.ELEMENT:
                    return this.executeElement(node, env);
                case ASTNodeType.ASSIGNMENT:
                    return this.executeAssignment(node, env);
                case ASTNodeType.INDEX_ASSIGNMENT:
                    return this.executeIndexAssignment(node, env);
                case ASTNodeType.DOT_ASSIGNMENT:
                    return this.executeDotAssignment(node, env);
                case ASTNodeType.RETURN:
                    return this.executeReturn(node, env);
                case ASTNodeType.YIELD:
                    return this.executeYield(node, env);
                case ASTNodeType.SKIP:
                    return this.executeSkip(node, env);
                case ASTNodeType.GOTO:
                    return this.executeGoto(node, env);
                case ASTNodeType.IDENTIFIER:
                    return this.executeIdentifier(node, env);
                case ASTNodeType.LITERAL:
                    return this.executeLiteral(node);
                case ASTNodeType.BINARY_OP:
                    return this.executeBinaryOp(node, env);
                case ASTNodeType.UNARY_OP:
                    return this.executeUnaryOp(node, env);
                case ASTNodeType.TERNARY:
                    return this.executeTernary(node, env);
                case ASTNodeType.LOOP:
                    return this.executeLoop(node, env);
                case ASTNodeType.COVER:
                    return this.executeCover(node, env);
                case ASTNodeType.CALL:
                    return this.executeCall(node, env);
                case ASTNodeType.MEMBER_ACCESS:
                    return this.executeMemberAccess(node, env);
                case ASTNodeType.INDEX_ACCESS:
                    return this.executeIndexAccess(node, env);
                case ASTNodeType.LAMBDA:
                    return this.executeLambda(node, env);
                case ASTNodeType.SELF:
                    return this.executeSelf(node, env);
                case ASTNodeType.SELFCOPY:
                    return this.executeSelfCopy(node, env);
                default:
                    return new AquaValue('null', null);
            }
        }
        
        executeTable(node, env) {
            if (node.isTopLevel) {
                const table = new AquaTable();
                const tableEnv = new Environment(env);
                for (const elem of node.elements) {
                    table.addElement(elem.name, elem.expr, this, tableEnv);
                }
                tableEnv.define('self', table.selfValue);
                tableEnv.define('selfcopy', new AquaValue('table', table.clone()));
                try {
                    for (let i = 0; i < table.elements.length; i++) {
                        const elem = table.elements[i];
                        if (!elem.executed) {
                            const value = this.execute(elem.expr, tableEnv);
                            elem.value = value;
                            elem.executed = true;
                            if (elem.name !== null) {
                                tableEnv.define(elem.name, value);
                            }
                        }
                    }
                } catch (e) {
                    if (e instanceof ReturnException) {
                        return e.value;
                    }
                    if (e instanceof YieldException) {
                        return e.value;
                    }
                    throw e;
                }
                return table.selfValue;
            } else {
                const lambda = new AquaLambda([], [], node.elements, this.globalEnv);
                lambda.isTable = true;
                return new AquaValue('lambda', lambda);
            }
        }
        
        executeElement(node, env) {
            const value = this.execute(node.expr, env);
            node.value = value;
            return value;
        }
        
        executeAssignment(node, env) {
            const value = this.execute(node.value, env);
            if (node.name) {
                env.set(node.name, value);
            }
            return value;
        }
        
        executeIndexAssignment(node, env) {
            const obj = this.execute(node.object, env);
            const index = this.execute(node.index, env);
            const value = this.execute(node.value, env);
            if (obj.type === 'table') {
                obj.value.setValue(index.value, value);
            }
            return value;
        }
        
        executeDotAssignment(node, env) {
            const obj = this.execute(node.object, env);
            const value = this.execute(node.value, env);
            if (obj.type === 'table') {
                obj.value.setValue(node.property, value);
            }
            return value;
        }
        
        executeReturn(node, env) {
            const value = node.value ? this.execute(node.value, env) : new AquaValue('null', null);
            throw new ReturnException(value);
        }
        
        executeYield(node, env) {
            const value = node.value ? this.execute(node.value, env) : new AquaValue('null', null);
            throw new YieldException(value);
        }
        
        executeSkip() {
            throw new SkipException();
        }
        
        executeGoto(node) {
            throw new GotoException(node.target);
        }
        
        executeIdentifier(node, env) {
            return env.get(node.name);
        }
        
        executeLiteral(node) {
            let type;
            switch (node.valueType) {
                case TokenType.INT_VALUE: type = 'number'; break;
                case TokenType.FLOAT_VALUE: type = 'number'; break;
                case TokenType.STRING_VALUE: type = 'string'; break;
                case TokenType.BOOL_VALUE: type = 'boolean'; break;
                case TokenType.NULL_VALUE: type = 'null'; break;
                default: type = 'null';
            }
            return new AquaValue(type, node.value);
        }
        
        executeBinaryOp(node, env) {
            const left = this.execute(node.left, env);
            const right = this.execute(node.right, env);
            switch (node.operator) {
                case '+':
                    if (left.type === 'string' || right.type === 'string') {
                        return new AquaValue('string', left.toString() + right.toString());
                    }
                    return new AquaValue('number', left.value + right.value);
                case '-':
                    return new AquaValue('number', left.value - right.value);
                case '*':
                    return new AquaValue('number', left.value * right.value);
                case '/':
                    return new AquaValue('number', left.value / right.value);
                case '%':
                    return new AquaValue('number', left.value % right.value);
                case '>':
                    return new AquaValue('boolean', left.value > right.value);
                case '<':
                    return new AquaValue('boolean', left.value < right.value);
                case '>=':
                    return new AquaValue('boolean', left.value >= right.value);
                case '<=':
                    return new AquaValue('boolean', left.value <= right.value);
                case '==':
                    return new AquaValue('boolean', left.value === right.value);
                case '!=':
                    return new AquaValue('boolean', left.value !== right.value);
                case '&&':
                    return new AquaValue('boolean', this.isTruthy(left) && this.isTruthy(right));
                case '||':
                    return new AquaValue('boolean', this.isTruthy(left) || this.isTruthy(right));
                default:
                    return new AquaValue('null', null);
            }
        }
        
        executeUnaryOp(node, env) {
            const operand = this.execute(node.operand, env);
            switch (node.operator) {
                case '-':
                    return new AquaValue('number', -operand.value);
                case '!':
                    return new AquaValue('boolean', !this.isTruthy(operand));
                default:
                    return operand;
            }
        }
        
        executeTernary(node, env) {
            const cond = this.execute(node.condition, env);
            if (this.isTruthy(cond)) {
                return this.execute(node.consequent, env);
            }
            return this.execute(node.alternate, env);
        }
        
        executeLoop(node, env) {
            let lastValue = new AquaValue('null', null);
            while (this.isTruthy(this.execute(node.condition, env))) {
                try {
                    lastValue = this.execute(node.loopExpr, env);
                } catch (e) {
                    if (e instanceof SkipException) {
                    } else {
                        throw e;
                    }
                }
                lastValue = this.execute(node.iterExpr, env);
            }
            return lastValue;
        }
        
        executeCover(node, env) {
            const left = this.execute(node.left, env);
            const right = this.execute(node.right, env);
            const getBody = (v) => {
                if (v.type === 'lambda') return v.value.body;
                if (v.type === 'table') return v.value.elements.map(e => ({ name: e.name, expr: e.expr }));
                return null;
            };
            const leftBody = getBody(left);
            const rightBody = getBody(right);
            if (leftBody && rightBody) {
                const merged = [...leftBody];
                const nameToIdx = new Map();
                leftBody.forEach((elem, idx) => {
                    if (elem.name !== null) nameToIdx.set(elem.name, idx);
                });
                for (const elem of rightBody) {
                    if (elem.name !== null) {
                        if (nameToIdx.has(elem.name)) {
                            merged[nameToIdx.get(elem.name)] = elem;
                        } else {
                            merged.push(elem);
                        }
                    } else {
                        merged.push(elem);
                    }
                }
                const resultLambda = new AquaLambda([], [], merged, this.globalEnv);
                resultLambda.isTable = true;
                return new AquaValue('lambda', resultLambda);
            }
            return right;
        }
        
        _executeLambda(lambda, args) {
            if (!lambda.table) {
                const tableEnv = lambda.isTable ? new Environment(this.globalEnv) : new Environment(lambda.env);
                lambda.table = new AquaTable();
                for (const ref of lambda.refs) {
                    tableEnv.define(ref, lambda.env.get(ref));
                }
                lambda.tableEnv = tableEnv;
                tableEnv.define('self', lambda.table.selfValue);
                for (const elem of lambda.body) {
                    lambda.table.addElement(elem.name, elem.expr, this, tableEnv);
                }
            }
            
            const paramEnv = new Environment(lambda.tableEnv);
            paramEnv.define('self', lambda.table.selfValue);
            for (let i = 0; i < lambda.params.length; i++) {
                paramEnv.define(lambda.params[i], args[i] || new AquaValue('null', null));
            }
            
            let startIdx = 0;
            let execEnv = paramEnv;
            
            if (lambda.table.isResumable && lambda.table.resumeIndex > 0) {
                startIdx = lambda.table.resumeIndex;
                execEnv = lambda.table.resumeEnv;
                lambda.table.resumeIndex = 0;
                lambda.table.resumeEnv = null;
            }
            
            lambda.paramEnv = paramEnv;
            
            let lastIdx = startIdx;
            try {
                for (let i = startIdx; i < lambda.table.elements.length; i++) {
                    lastIdx = i;
                    const elem = lambda.table.elements[i];
                    if (!elem.executed) {
                        const value = this.execute(elem.expr, execEnv);
                        elem.value = value;
                        elem.executed = true;
                        if (elem.name !== null) {
                            execEnv.define(elem.name, value);
                        }
                    }
                }
            } catch (e) {
                if (e instanceof YieldException) {
                    lambda.table.isResumable = true;
                    lambda.table.resumeIndex = lastIdx + 1;
                    lambda.table.resumeEnv = execEnv;
                    return e.value;
                }
                if (e instanceof ReturnException) {
                    lambda.table.isResumable = false;
                    lambda.table.resumeIndex = 0;
                    lambda.table.resumeEnv = null;
                    for (const el of lambda.table.elements) {
                        el.executed = false;
                    }
                    return e.value;
                }
                throw e;
            }
            
            lambda.table.isResumable = false;
            lambda.table.resumeIndex = 0;
            lambda.table.resumeEnv = null;
            for (const el of lambda.table.elements) {
                el.executed = false;
            }
            return lambda.table.selfValue;
        }
        
        executeCall(node, env) {
            const callee = this.execute(node.callee, env);
            const args = node.arguments.map(arg => this.execute(arg, env));
            if (callee.type === 'function') {
                const func = callee.value;
                if (func.isNative) {
                    return func.call(args);
                }
                return new AquaValue('null', null);
            }
            if (callee.type === 'lambda') {
                const lambda = callee.value;
                return this._executeLambda(lambda, args);
            }
            return new AquaValue('null', null);
        }
        
        executeMemberAccess(node, env) {
            const obj = this.execute(node.object, env);
            if (obj.type === 'lambda') {
                if (obj.value.table) {
                    return obj.value.table.getValue(node.property);
                }
                return new AquaValue('null', null);
            }
            if (obj.type === 'table') {
                return obj.value.getValue(node.property);
            }
            return new AquaValue('null', null);
        }
        
        executeIndexAccess(node, env) {
            const obj = this.execute(node.object, env);
            const index = this.execute(node.index, env);
            if (obj.type === 'lambda') {
                if (obj.value.table) {
                    return obj.value.table.getValue(index.value);
                }
                return new AquaValue('null', null);
            }
            if (obj.type === 'table') {
                return obj.value.getValue(index.value);
            }
            return new AquaValue('null', null);
        }
        
        
        executeLambda(node, env) {
            return new AquaValue('lambda', new AquaLambda(node.refs, node.params, node.body, env));
        }
        
        executeSelf(node, env) {
            return env.get('self');
        }
        
        executeSelfCopy(node, env) {
            const selfVal = env.get('self');
            if (selfVal.type === 'table') {
                return new AquaValue('table', selfVal.value.clone());
            }
            return selfVal;
        }
        
        isTruthy(value) {
            if (value.type === 'null') return false;
            if (value.type === 'boolean') return value.value;
            if (value.type === 'number') return value.value !== 0;
            if (value.type === 'string') return value.value.length > 0;
            return true;
        }
    }

    function execute(code) {
        try {
            const lexer = new Lexer(code);
            const tokens = lexer.tokenize();
            const parser = new Parser(tokens);
            const ast = parser.parse();
            const interpreter = new Interpreter();
            const result = interpreter.interpret(ast);
            return result.value;
        } catch (e) {
            console.error(e);
            throw e;
        }
    }
    
    function setPrintFunction(func) {
        currentPrintFunction = func;
    }
    
    function print(msg) {
        currentPrintFunction(msg);
    }

    return {
        execute,
        print,
        setPrintFunction,
        TokenType,
        Token,
        Lexer,
        Parser,
        Interpreter
    };

})();
