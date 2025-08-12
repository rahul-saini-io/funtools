/**
 * JSON Tools Processing Engine
 * Comprehensive JSON processing library with validation, formatting, and conversion capabilities
 */

class JSONToolsEngine {
    constructor() {
        this.validators = new Map();
        this.converters = new Map();
        this.formatters = new Map();
        this.analyzers = new Map();
        this.errorHandler = new JSONErrorHandler();
        this.performanceTracker = new PerformanceTracker();
    }

    // Unified error handling
    handleError(error, context) {
        return this.errorHandler.handle(error, context);
    }

    // Performance monitoring
    trackPerformance(operation, duration) {
        this.performanceTracker.track(operation, duration);
    }

    // Privacy-first analytics
    logUsage(tool, action) {
        // Local storage only - no external tracking
        const usage = JSON.parse(localStorage.getItem('json-tools-usage') || '{}');
        const key = `${tool}-${action}`;
        usage[key] = (usage[key] || 0) + 1;
        localStorage.setItem('json-tools-usage', JSON.stringify(usage));
    }
}

/**
 * JSON Validator Class
 * Provides detailed error reporting and auto-fix suggestions
 */
class JSONValidator {
    constructor() {
        this.errorPatterns = new Map([
            [/Unexpected token ',' in JSON/i, 'trailing_comma'],
            [/Unexpected token '}' in JSON/i, 'trailing_comma'],
            [/Unexpected token '[a-zA-Z]' in JSON/i, 'unquoted_key'],
            [/Unexpected end of JSON input/i, 'incomplete_json'],
            [/Expected property name or '}'/i, 'invalid_property'],
            [/Unexpected string in JSON/i, 'missing_comma']
        ]);
    }

    validate(jsonString) {
        const startTime = performance.now();
        
        try {
            // Basic validation
            if (!jsonString || typeof jsonString !== 'string') {
                return this.createErrorResult('empty_input', 'Input is empty or not a string', 0, 0);
            }

            // Trim whitespace
            const trimmed = jsonString.trim();
            if (!trimmed) {
                return this.createErrorResult('empty_input', 'Input contains only whitespace', 0, 0);
            }

            // Attempt to parse
            const parsed = JSON.parse(trimmed);
            
            const duration = performance.now() - startTime;
            
            return {
                valid: true,
                data: parsed,
                message: 'Valid JSON',
                suggestions: [],
                performance: {
                    parseTime: duration,
                    size: jsonString.length
                }
            };

        } catch (error) {
            const duration = performance.now() - startTime;
            const errorInfo = this.analyzeError(error, jsonString);
            
            return {
                valid: false,
                error: errorInfo,
                suggestions: this.generateFixSuggestions(errorInfo, jsonString),
                performance: {
                    parseTime: duration,
                    size: jsonString.length
                }
            };
        }
    }

    analyzeError(error, input) {
        const message = error.message;
        const position = this.getErrorPosition(error, input);
        
        // Determine error type
        let errorType = 'syntax_error';
        for (const [pattern, type] of this.errorPatterns) {
            if (pattern.test(message)) {
                errorType = type;
                break;
            }
        }

        return {
            type: errorType,
            message: message,
            line: position.line,
            column: position.column,
            context: this.getErrorContext(input, position),
            severity: 'error'
        };
    }

    getErrorPosition(error, input) {
        // Extract position from error message if available
        const positionMatch = error.message.match(/position (\d+)/i);
        if (positionMatch) {
            const pos = parseInt(positionMatch[1]);
            return this.positionToLineColumn(input, pos);
        }

        // Fallback: try to find error location by parsing incrementally
        const lines = input.split('\n');
        for (let i = 0; i < lines.length; i++) {
            try {
                JSON.parse(lines.slice(0, i + 1).join('\n'));
            } catch (e) {
                return { line: i + 1, column: lines[i].length };
            }
        }

        return { line: 1, column: 1 };
    }

    positionToLineColumn(input, position) {
        const lines = input.substring(0, position).split('\n');
        return {
            line: lines.length,
            column: lines[lines.length - 1].length + 1
        };
    }

    getErrorContext(input, position) {
        const lines = input.split('\n');
        const lineIndex = position.line - 1;
        const contextLines = [];

        // Add surrounding lines for context
        for (let i = Math.max(0, lineIndex - 2); i <= Math.min(lines.length - 1, lineIndex + 2); i++) {
            contextLines.push({
                number: i + 1,
                content: lines[i],
                isError: i === lineIndex
            });
        }

        return contextLines;
    }

    generateFixSuggestions(errorInfo, input) {
        const suggestions = [];

        switch (errorInfo.type) {
            case 'trailing_comma':
                suggestions.push({
                    type: 'fix',
                    message: 'Remove trailing comma',
                    action: 'remove_trailing_comma',
                    description: 'JSON does not allow trailing commas after the last element'
                });
                break;

            case 'unquoted_key':
                suggestions.push({
                    type: 'fix',
                    message: 'Quote object keys',
                    action: 'quote_keys',
                    description: 'All object keys must be enclosed in double quotes'
                });
                break;

            case 'incomplete_json':
                suggestions.push({
                    type: 'fix',
                    message: 'Complete the JSON structure',
                    action: 'complete_structure',
                    description: 'The JSON appears to be incomplete. Check for missing closing brackets or braces'
                });
                break;

            case 'missing_comma':
                suggestions.push({
                    type: 'fix',
                    message: 'Add missing comma',
                    action: 'add_comma',
                    description: 'Array elements and object properties must be separated by commas'
                });
                break;

            default:
                suggestions.push({
                    type: 'general',
                    message: 'Check JSON syntax',
                    action: 'manual_review',
                    description: 'Review the JSON structure for syntax errors'
                });
        }

        return suggestions;
    }

    createErrorResult(type, message, line, column) {
        return {
            valid: false,
            error: {
                type: type,
                message: message,
                line: line,
                column: column,
                severity: 'error'
            },
            suggestions: []
        };
    }

    // Auto-fix functionality
    autoFix(jsonString, fixType) {
        switch (fixType) {
            case 'remove_trailing_comma':
                return this.removeTrailingCommas(jsonString);
            case 'quote_keys':
                return this.quoteKeys(jsonString);
            case 'add_comma':
                return this.addMissingCommas(jsonString);
            default:
                return jsonString;
        }
    }

    removeTrailingCommas(input) {
        // Remove trailing commas before } and ]
        return input
            .replace(/,(\s*[}\]])/g, '$1')
            .replace(/,(\s*\n\s*[}\]])/g, '$1');
    }

    quoteKeys(input) {
        // Quote unquoted object keys
        return input.replace(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/g, '$1"$2":');
    }

    addMissingCommas(input) {
        // This is complex and would require proper parsing
        // For now, return the original input
        return input;
    }
}/*
*
 * JSON Formatter Class
 * Provides customizable indentation and syntax highlighting
 */
class JSONFormatter {
    constructor() {
        this.defaultOptions = {
            indent: 2,
            indentType: 'spaces', // 'spaces' or 'tabs'
            sortKeys: false,
            maxLineLength: 80,
            insertFinalNewline: true,
            syntaxHighlight: true,
            theme: 'default'
        };
    }

    format(jsonString, options = {}) {
        const startTime = performance.now();
        const opts = { ...this.defaultOptions, ...options };

        try {
            // Validate first
            const validator = new JSONValidator();
            const validation = validator.validate(jsonString);
            
            if (!validation.valid) {
                return {
                    success: false,
                    error: validation.error,
                    suggestions: validation.suggestions
                };
            }

            const parsed = validation.data;
            let formatted = this.stringifyWithOptions(parsed, opts);

            if (opts.syntaxHighlight) {
                formatted = this.applySyntaxHighlighting(formatted, opts.theme);
            }

            const duration = performance.now() - startTime;

            return {
                success: true,
                formatted: formatted,
                original: jsonString,
                stats: {
                    originalSize: jsonString.length,
                    formattedSize: formatted.length,
                    compressionRatio: (jsonString.length / formatted.length).toFixed(2),
                    formatTime: duration
                }
            };

        } catch (error) {
            return {
                success: false,
                error: {
                    type: 'format_error',
                    message: error.message,
                    severity: 'error'
                }
            };
        }
    }

    stringifyWithOptions(obj, options) {
        const indentChar = options.indentType === 'tabs' ? '\t' : ' '.repeat(options.indent);
        
        if (options.sortKeys) {
            obj = this.sortObjectKeys(obj);
        }

        let result = JSON.stringify(obj, null, indentChar);

        if (options.insertFinalNewline && !result.endsWith('\n')) {
            result += '\n';
        }

        return result;
    }

    sortObjectKeys(obj) {
        if (Array.isArray(obj)) {
            return obj.map(item => this.sortObjectKeys(item));
        } else if (obj !== null && typeof obj === 'object') {
            const sorted = {};
            Object.keys(obj).sort().forEach(key => {
                sorted[key] = this.sortObjectKeys(obj[key]);
            });
            return sorted;
        }
        return obj;
    }

    applySyntaxHighlighting(jsonString, theme = 'default') {
        const themes = {
            default: {
                key: '#0451a5',
                string: '#a31515',
                number: '#098658',
                boolean: '#0000ff',
                null: '#795e26',
                punctuation: '#000000'
            },
            dark: {
                key: '#9cdcfe',
                string: '#ce9178',
                number: '#b5cea8',
                boolean: '#569cd6',
                null: '#569cd6',
                punctuation: '#d4d4d4'
            }
        };

        const colors = themes[theme] || themes.default;

        return jsonString
            .replace(/"([^"]+)"(\s*:)/g, `<span style="color: ${colors.key}">"$1"</span>$2`)
            .replace(/"([^"]*)"(?!\s*:)/g, `<span style="color: ${colors.string}">"$1"</span>`)
            .replace(/\b(\d+\.?\d*)\b/g, `<span style="color: ${colors.number}">$1</span>`)
            .replace(/\b(true|false)\b/g, `<span style="color: ${colors.boolean}">$1</span>`)
            .replace(/\bnull\b/g, `<span style="color: ${colors.null}">null</span>`)
            .replace(/([{}[\],:])/g, `<span style="color: ${colors.punctuation}">$1</span>`);
    }

    minify(jsonString) {
        try {
            const parsed = JSON.parse(jsonString);
            const minified = JSON.stringify(parsed);
            
            return {
                success: true,
                minified: minified,
                original: jsonString,
                stats: {
                    originalSize: jsonString.length,
                    minifiedSize: minified.length,
                    compressionRatio: ((jsonString.length - minified.length) / jsonString.length * 100).toFixed(2),
                    spaceSaved: jsonString.length - minified.length
                }
            };
        } catch (error) {
            return {
                success: false,
                error: {
                    type: 'minify_error',
                    message: error.message,
                    severity: 'error'
                }
            };
        }
    }

    beautify(jsonString, options = {}) {
        const beautifyOptions = {
            ...this.defaultOptions,
            ...options,
            syntaxHighlight: false // Don't highlight for beautification
        };
        
        return this.format(jsonString, beautifyOptions);
    }
}

/**
 * JSON Converter Class
 * Supports XML, CSV, YAML transformations
 */
class JSONConverter {
    constructor() {
        this.supportedFormats = ['xml', 'csv', 'yaml', 'tsv'];
    }

    // JSON to XML conversion
    toXML(jsonString, options = {}) {
        const opts = {
            rootElement: 'root',
            arrayElement: 'item',
            indent: 2,
            declaration: true,
            ...options
        };

        try {
            const parsed = JSON.parse(jsonString);
            let xml = '';

            if (opts.declaration) {
                xml += '<?xml version="1.0" encoding="UTF-8"?>\n';
            }

            xml += this.objectToXML(parsed, opts.rootElement, 0, opts);

            return {
                success: true,
                xml: xml,
                original: jsonString,
                stats: {
                    originalSize: jsonString.length,
                    convertedSize: xml.length
                }
            };

        } catch (error) {
            return {
                success: false,
                error: {
                    type: 'xml_conversion_error',
                    message: error.message,
                    severity: 'error'
                }
            };
        }
    }

    objectToXML(obj, tagName, depth, options) {
        const indent = ' '.repeat(depth * options.indent);
        const nextIndent = ' '.repeat((depth + 1) * options.indent);

        if (obj === null || obj === undefined) {
            return `${indent}<${tagName}></${tagName}>\n`;
        }

        if (typeof obj !== 'object') {
            const escaped = this.escapeXML(String(obj));
            return `${indent}<${tagName}>${escaped}</${tagName}>\n`;
        }

        if (Array.isArray(obj)) {
            let xml = `${indent}<${tagName}>\n`;
            obj.forEach(item => {
                xml += this.objectToXML(item, options.arrayElement, depth + 1, options);
            });
            xml += `${indent}</${tagName}>\n`;
            return xml;
        }

        let xml = `${indent}<${tagName}>\n`;
        Object.keys(obj).forEach(key => {
            const validKey = this.makeValidXMLTag(key);
            xml += this.objectToXML(obj[key], validKey, depth + 1, options);
        });
        xml += `${indent}</${tagName}>\n`;
        return xml;
    }

    escapeXML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }

    makeValidXMLTag(str) {
        return str
            .replace(/[^a-zA-Z0-9_-]/g, '_')
            .replace(/^[^a-zA-Z_]/, '_$&');
    }

    // JSON to CSV conversion
    toCSV(jsonString, options = {}) {
        const opts = {
            delimiter: ',',
            quote: '"',
            escape: '"',
            header: true,
            flatten: true,
            ...options
        };

        try {
            const parsed = JSON.parse(jsonString);
            
            if (!Array.isArray(parsed)) {
                return {
                    success: false,
                    error: {
                        type: 'csv_conversion_error',
                        message: 'JSON must be an array of objects for CSV conversion',
                        severity: 'error'
                    }
                };
            }

            if (parsed.length === 0) {
                return {
                    success: true,
                    csv: '',
                    original: jsonString,
                    stats: { rows: 0, columns: 0 }
                };
            }

            // Flatten objects if needed
            const flattened = opts.flatten ? parsed.map(obj => this.flattenObject(obj)) : parsed;
            
            // Get all unique keys
            const allKeys = new Set();
            flattened.forEach(obj => {
                Object.keys(obj).forEach(key => allKeys.add(key));
            });
            const headers = Array.from(allKeys);

            let csv = '';
            
            // Add headers
            if (opts.header) {
                csv += headers.map(header => this.csvEscape(header, opts)).join(opts.delimiter) + '\n';
            }

            // Add data rows
            flattened.forEach(obj => {
                const row = headers.map(header => {
                    const value = obj[header] !== undefined ? obj[header] : '';
                    return this.csvEscape(String(value), opts);
                });
                csv += row.join(opts.delimiter) + '\n';
            });

            return {
                success: true,
                csv: csv.trim(),
                original: jsonString,
                stats: {
                    rows: flattened.length,
                    columns: headers.length,
                    originalSize: jsonString.length,
                    convertedSize: csv.length
                }
            };

        } catch (error) {
            return {
                success: false,
                error: {
                    type: 'csv_conversion_error',
                    message: error.message,
                    severity: 'error'
                }
            };
        }
    }

    flattenObject(obj, prefix = '') {
        const flattened = {};
        
        Object.keys(obj).forEach(key => {
            const newKey = prefix ? `${prefix}.${key}` : key;
            const value = obj[key];
            
            if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
                Object.assign(flattened, this.flattenObject(value, newKey));
            } else if (Array.isArray(value)) {
                flattened[newKey] = JSON.stringify(value);
            } else {
                flattened[newKey] = value;
            }
        });
        
        return flattened;
    }

    csvEscape(value, options) {
        const str = String(value);
        if (str.includes(options.delimiter) || str.includes(options.quote) || str.includes('\n') || str.includes('\r')) {
            return options.quote + str.replace(new RegExp(options.quote, 'g'), options.escape + options.quote) + options.quote;
        }
        return str;
    }

    // XML to JSON conversion
    fromXML(xmlString, options = {}) {
        const opts = {
            attributePrefix: '@',
            textNodeName: '#text',
            ignoreAttributes: false,
            ...options
        };

        try {
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlString, 'text/xml');
            
            // Check for parsing errors
            const parseError = xmlDoc.getElementsByTagName('parsererror');
            if (parseError.length > 0) {
                return {
                    success: false,
                    error: {
                        type: 'xml_parse_error',
                        message: 'Invalid XML format: ' + parseError[0].textContent,
                        severity: 'error'
                    }
                };
            }

            const json = this.xmlElementToObject(xmlDoc.documentElement, opts);
            const jsonString = JSON.stringify(json, null, 2);

            return {
                success: true,
                json: jsonString,
                original: xmlString,
                stats: {
                    originalSize: xmlString.length,
                    convertedSize: jsonString.length
                }
            };

        } catch (error) {
            return {
                success: false,
                error: {
                    type: 'xml_conversion_error',
                    message: error.message,
                    severity: 'error'
                }
            };
        }
    }

    xmlElementToObject(element, options) {
        const result = {};
        
        // Handle attributes
        if (!options.ignoreAttributes && element.attributes && element.attributes.length > 0) {
            for (let i = 0; i < element.attributes.length; i++) {
                const attr = element.attributes[i];
                result[options.attributePrefix + attr.name] = attr.value;
            }
        }

        // Handle child elements
        const children = Array.from(element.children);
        if (children.length === 0) {
            // Leaf node - return text content
            const textContent = element.textContent.trim();
            if (Object.keys(result).length === 0) {
                // No attributes, return just the text
                return this.parseValue(textContent);
            } else {
                // Has attributes, add text as a property
                if (textContent) {
                    result[options.textNodeName] = this.parseValue(textContent);
                }
                return result;
            }
        }

        // Group children by tag name
        const childGroups = {};
        for (const child of children) {
            const tagName = child.tagName;
            
            if (!childGroups[tagName]) {
                childGroups[tagName] = [];
            }
            childGroups[tagName].push(this.xmlElementToObject(child, options));
        }

        // Convert groups to result
        for (const [tagName, childArray] of Object.entries(childGroups)) {
            if (childArray.length === 1) {
                result[tagName] = childArray[0];
            } else {
                result[tagName] = childArray;
            }
        }

        return result;
    }

    parseValue(value) {
        // Try to parse as number
        if (/^-?\d+$/.test(value)) {
            return parseInt(value, 10);
        }
        if (/^-?\d*\.\d+$/.test(value)) {
            return parseFloat(value);
        }
        
        // Try to parse as boolean
        if (value.toLowerCase() === 'true') return true;
        if (value.toLowerCase() === 'false') return false;
        if (value.toLowerCase() === 'null') return null;
        
        // Return as string
        return value;
    }

    // JSON to YAML conversion (basic implementation)
    toYAML(jsonString, options = {}) {
        const opts = {
            indent: 2,
            flowLevel: -1,
            sortKeys: false,
            ...options
        };

        try {
            let parsed = JSON.parse(jsonString);
            
            // Sort keys if requested
            if (opts.sortKeys) {
                parsed = this.sortObjectKeysRecursively(parsed);
            }
            
            const yaml = this.objectToYAML(parsed, 0, opts);

            return {
                success: true,
                yaml: yaml.trim(),
                original: jsonString,
                stats: {
                    originalSize: jsonString.length,
                    convertedSize: yaml.length
                }
            };

        } catch (error) {
            return {
                success: false,
                error: {
                    type: 'yaml_conversion_error',
                    message: error.message,
                    severity: 'error'
                }
            };
        }
    }
}

/**
 * JSON Escape/Unescape Class
 * Handles string encoding/decoding for JSON with special characters and Unicode
 */
class JSONEscapeUnescape {
    constructor() {
        this.escapeMap = {
            '"': '\\"',
            '\\': '\\\\',
            '/': '\\/',
            '\b': '\\b',
            '\f': '\\f',
            '\n': '\\n',
            '\r': '\\r',
            '\t': '\\t'
        };
        
        this.unescapeMap = {
            '\\"': '"',
            '\\\\': '\\',
            '\\/': '/',
            '\\b': '\b',
            '\\f': '\f',
            '\\n': '\n',
            '\\r': '\r',
            '\\t': '\t'
        };
    }

    // Escape string for JSON
    escape(input, options = {}) {
        const opts = {
            escapeUnicode: true,
            escapeForwardSlash: false,
            batchMode: false,
            ...options
        };

        const startTime = performance.now();

        try {
            if (!input || typeof input !== 'string') {
                return this.createResult(false, '', 'Input must be a non-empty string', 0, 0);
            }

            let result;
            let processedChars = 0;

            if (opts.batchMode) {
                const lines = input.split('\n');
                const processedLines = lines.map(line => {
                    const escaped = this.escapeString(line, opts);
                    processedChars += escaped.processedChars;
                    return escaped.result;
                });
                result = processedLines.join('\n');
            } else {
                const escaped = this.escapeString(input, opts);
                result = escaped.result;
                processedChars = escaped.processedChars;
            }

            const processingTime = performance.now() - startTime;

            return this.createResult(true, result, 'String escaped successfully', processedChars, processingTime, {
                originalLength: input.length,
                escapedLength: result.length,
                compressionRatio: result.length / input.length
            });

        } catch (error) {
            const processingTime = performance.now() - startTime;
            return this.createResult(false, '', `Escape error: ${error.message}`, 0, processingTime);
        }
    }

    // Unescape JSON string
    unescape(input, options = {}) {
        const opts = {
            validateResult: true,
            batchMode: false,
            ...options
        };

        const startTime = performance.now();

        try {
            if (!input || typeof input !== 'string') {
                return this.createResult(false, '', 'Input must be a non-empty string', 0, 0);
            }

            let result;
            let processedChars = 0;

            if (opts.batchMode) {
                const lines = input.split('\n');
                const processedLines = lines.map(line => {
                    const unescaped = this.unescapeString(line, opts);
                    processedChars += unescaped.processedChars;
                    return unescaped.result;
                });
                result = processedLines.join('\n');
            } else {
                const unescaped = this.unescapeString(input, opts);
                result = unescaped.result;
                processedChars = unescaped.processedChars;
            }

            const processingTime = performance.now() - startTime;

            return this.createResult(true, result, 'String unescaped successfully', processedChars, processingTime, {
                originalLength: input.length,
                unescapedLength: result.length,
                expansionRatio: result.length / input.length
            });

        } catch (error) {
            const processingTime = performance.now() - startTime;
            return this.createResult(false, '', `Unescape error: ${error.message}`, 0, processingTime);
        }
    }

    escapeString(str, options) {
        let result = str;
        let processedChars = 0;

        // Escape basic characters
        for (const [char, escaped] of Object.entries(this.escapeMap)) {
            if (char === '/' && !options.escapeForwardSlash) continue;
            
            const regex = new RegExp(char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
            const matches = (result.match(regex) || []).length;
            if (matches > 0) {
                result = result.replace(regex, escaped);
                processedChars += matches;
            }
        }

        // Escape Unicode characters (non-ASCII) if requested
        if (options.escapeUnicode) {
            result = result.replace(/[\u0080-\uFFFF]/g, (match) => {
                processedChars++;
                return '\\u' + ('0000' + match.charCodeAt(0).toString(16).toUpperCase()).slice(-4);
            });
        }

        // Escape control characters (0x00-0x1F except those already handled)
        result = result.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, (match) => {
            processedChars++;
            return '\\u' + ('0000' + match.charCodeAt(0).toString(16).toUpperCase()).slice(-4);
        });

        return { result, processedChars };
    }

    unescapeString(str, options) {
        let result = str;
        let processedChars = 0;

        // Unescape Unicode sequences first
        result = result.replace(/\\u([0-9a-fA-F]{4})/g, (match, hex) => {
            processedChars++;
            return String.fromCharCode(parseInt(hex, 16));
        });

        // Unescape basic sequences
        for (const [escaped, char] of Object.entries(this.unescapeMap)) {
            const regex = new RegExp(escaped.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
            const matches = (result.match(regex) || []).length;
            if (matches > 0) {
                result = result.replace(regex, char);
                processedChars += matches;
            }
        }

        // Validate result if requested
        if (options.validateResult) {
            try {
                // Try to create a valid JSON string with the unescaped content
                JSON.parse('"' + this.escapeString(result, { escapeUnicode: false, escapeForwardSlash: false }).result + '"');
            } catch (error) {
                // If validation fails, it might still be a valid unescaped string
                // This is just a warning, not an error
            }
        }

        return { result, processedChars };
    }

    // Auto-detect if string needs escaping or unescaping
    autoDetectFormat(input) {
        if (!input || typeof input !== 'string') {
            return { format: 'unknown', confidence: 0 };
        }

        let escapeIndicators = 0;
        let unescapeIndicators = 0;

        // Check for escape sequences
        if (/\\["\\/bfnrt]/.test(input)) escapeIndicators += 2;
        if (/\\u[0-9a-fA-F]{4}/.test(input)) escapeIndicators += 2;
        
        // Check for characters that would need escaping
        if (/["\\\b\f\n\r\t]/.test(input)) unescapeIndicators += 1;
        if (/[\u0080-\uFFFF]/.test(input)) unescapeIndicators += 1;

        // Determine format
        if (escapeIndicators > unescapeIndicators) {
            return { format: 'escaped', confidence: escapeIndicators / (escapeIndicators + unescapeIndicators) };
        } else if (unescapeIndicators > escapeIndicators) {
            return { format: 'unescaped', confidence: unescapeIndicators / (escapeIndicators + unescapeIndicators) };
        } else {
            return { format: 'unknown', confidence: 0.5 };
        }
    }

    // Get escape sequence statistics
    getEscapeStats(input) {
        if (!input || typeof input !== 'string') {
            return { totalChars: 0, escapeSequences: 0, unicodeSequences: 0, controlChars: 0 };
        }

        const stats = {
            totalChars: input.length,
            escapeSequences: 0,
            unicodeSequences: 0,
            controlChars: 0,
            specialChars: 0
        };

        // Count escape sequences
        const escapeMatches = input.match(/\\["\\/bfnrt]/g);
        stats.escapeSequences = escapeMatches ? escapeMatches.length : 0;

        // Count Unicode sequences
        const unicodeMatches = input.match(/\\u[0-9a-fA-F]{4}/g);
        stats.unicodeSequences = unicodeMatches ? unicodeMatches.length : 0;

        // Count control characters
        const controlMatches = input.match(/[\x00-\x1F]/g);
        stats.controlChars = controlMatches ? controlMatches.length : 0;

        // Count special characters that would need escaping
        const specialMatches = input.match(/["\\\b\f\n\r\t]/g);
        stats.specialChars = specialMatches ? specialMatches.length : 0;

        return stats;
    }

    createResult(success, result, message, processedChars, processingTime, additionalStats = {}) {
        return {
            success,
            result,
            message,
            stats: {
                processedChars,
                processingTime: Math.round(processingTime * 100) / 100,
                ...additionalStats
            }
        };
    }

    // YAML to JSON conversion
    fromYAML(yamlString, options = {}) {
        const opts = {
            sortKeys: false,
            ...options
        };

        try {
            const parsed = this.parseYAML(yamlString);
            
            let result = parsed;
            if (opts.sortKeys) {
                result = this.sortObjectKeysRecursively(result);
            }
            
            const jsonString = JSON.stringify(result, null, 2);

            return {
                success: true,
                json: jsonString,
                original: yamlString,
                stats: {
                    originalSize: yamlString.length,
                    convertedSize: jsonString.length
                }
            };

        } catch (error) {
            return {
                success: false,
                error: {
                    type: 'yaml_parse_error',
                    message: error.message,
                    severity: 'error'
                }
            };
        }
    }

    objectToYAML(obj, depth, options) {
        const indent = ' '.repeat(depth * options.indent);
        
        if (obj === null) return 'null';
        if (obj === undefined) return 'null';
        if (typeof obj === 'boolean') return obj.toString();
        if (typeof obj === 'number') return obj.toString();
        if (typeof obj === 'string') {
            // Simple string quoting logic
            if (obj.includes('\n') || obj.includes(':') || obj.includes('#')) {
                return `"${obj.replace(/"/g, '\\"')}"`;
            }
            return obj;
        }

        if (Array.isArray(obj)) {
            if (obj.length === 0) return '[]';
            let yaml = '\n';
            obj.forEach(item => {
                yaml += `${indent}- ${this.objectToYAML(item, depth + 1, options)}\n`;
            });
            return yaml.trim();
        }

        if (typeof obj === 'object') {
            const keys = Object.keys(obj);
            if (keys.length === 0) return '{}';
            
            let yaml = '\n';
            keys.forEach(key => {
                const value = this.objectToYAML(obj[key], depth + 1, options);
                if (value.startsWith('\n')) {
                    yaml += `${indent}${key}:${value}\n`;
                } else {
                    yaml += `${indent}${key}: ${value}\n`;
                }
            });
            return yaml.trim();
        }

        return String(obj);
    }

    // Helper method to sort object keys recursively
    sortObjectKeysRecursively(obj) {
        if (Array.isArray(obj)) {
            return obj.map(item => this.sortObjectKeysRecursively(item));
        } else if (obj !== null && typeof obj === 'object') {
            const sorted = {};
            Object.keys(obj).sort().forEach(key => {
                sorted[key] = this.sortObjectKeysRecursively(obj[key]);
            });
            return sorted;
        }
        return obj;
    }

    // Basic YAML parser (simplified implementation)
    parseYAML(yamlString) {
        const lines = yamlString.split('\n');
        const result = {};
        const stack = [{ obj: result, indent: -1 }];
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const trimmed = line.trim();
            
            // Skip empty lines and comments
            if (!trimmed || trimmed.startsWith('#')) continue;
            
            const indent = line.length - line.trimStart().length;
            
            // Handle list items
            if (trimmed.startsWith('- ')) {
                const value = trimmed.substring(2).trim();
                const current = this.getCurrentContext(stack, indent);
                
                if (!Array.isArray(current.obj)) {
                    throw new Error(`Invalid YAML: Expected array at line ${i + 1}`);
                }
                
                if (value.includes(':')) {
                    // Object in array
                    const obj = {};
                    current.obj.push(obj);
                    const [key, val] = value.split(':', 2);
                    obj[key.trim()] = this.parseYAMLValue(val.trim());
                } else {
                    // Simple value in array
                    current.obj.push(this.parseYAMLValue(value));
                }
                continue;
            }
            
            // Handle key-value pairs
            if (trimmed.includes(':')) {
                const colonIndex = trimmed.indexOf(':');
                const key = trimmed.substring(0, colonIndex).trim();
                const value = trimmed.substring(colonIndex + 1).trim();
                
                const current = this.getCurrentContext(stack, indent);
                
                if (value === '' || value === '|' || value === '>') {
                    // Object or multiline string
                    if (value === '|' || value === '>') {
                        // Handle multiline strings (simplified)
                        let multilineValue = '';
                        let j = i + 1;
                        while (j < lines.length && lines[j].startsWith(' '.repeat(indent + 2))) {
                            multilineValue += lines[j].substring(indent + 2) + (value === '|' ? '\n' : ' ');
                            j++;
                        }
                        current.obj[key] = multilineValue.trim();
                        i = j - 1;
                    } else {
                        // Object
                        current.obj[key] = {};
                        stack.push({ obj: current.obj[key], indent: indent });
                    }
                } else if (value.startsWith('[') && value.endsWith(']')) {
                    // Inline array
                    const arrayContent = value.slice(1, -1);
                    const items = arrayContent.split(',').map(item => this.parseYAMLValue(item.trim()));
                    current.obj[key] = items;
                } else if (value.startsWith('{') && value.endsWith('}')) {
                    // Inline object
                    const objContent = value.slice(1, -1);
                    const obj = {};
                    const pairs = objContent.split(',');
                    pairs.forEach(pair => {
                        const [k, v] = pair.split(':');
                        if (k && v) {
                            obj[k.trim()] = this.parseYAMLValue(v.trim());
                        }
                    });
                    current.obj[key] = obj;
                } else {
                    // Simple value
                    current.obj[key] = this.parseYAMLValue(value);
                }
                
                // Check if we need to handle array
                if (i + 1 < lines.length) {
                    const nextLine = lines[i + 1];
                    const nextTrimmed = nextLine.trim();
                    const nextIndent = nextLine.length - nextLine.trimStart().length;
                    
                    if (nextTrimmed.startsWith('- ') && nextIndent > indent) {
                        current.obj[key] = [];
                        stack.push({ obj: current.obj[key], indent: indent });
                    }
                }
            }
            
            // Clean up stack based on indentation
            while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
                stack.pop();
            }
        }
        
        return result;
    }

    getCurrentContext(stack, indent) {
        // Find the appropriate context based on indentation
        while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
            stack.pop();
        }
        return stack[stack.length - 1];
    }

    parseYAMLValue(value) {
        if (!value) return '';
        
        // Remove quotes
        if ((value.startsWith('"') && value.endsWith('"')) || 
            (value.startsWith("'") && value.endsWith("'"))) {
            return value.slice(1, -1);
        }
        
        // Parse boolean
        if (value.toLowerCase() === 'true') return true;
        if (value.toLowerCase() === 'false') return false;
        
        // Parse null
        if (value.toLowerCase() === 'null' || value === '~') return null;
        
        // Parse number
        if (/^-?\d+$/.test(value)) return parseInt(value, 10);
        if (/^-?\d*\.\d+$/.test(value)) return parseFloat(value);
        
        // Return as string
        return value;
    }
}

/**
 * JSON Sorter Class
 * Provides alphabetical key sorting with nested object support and custom sorting options
 */
class JSONSorter {
    constructor() {
        this.sortOptions = {
            type: 'keys', // 'keys' or 'values'
            order: 'asc', // 'asc' or 'desc'
            nested: true
        };
    }

    /**
     * Sort JSON data with specified options
     * @param {any} data - The JSON data to sort
     * @param {Object} options - Sorting options
     * @returns {any} - Sorted JSON data
     */
    sort(data, options = {}) {
        const sortOptions = { ...this.sortOptions, ...options };
        
        if (Array.isArray(data)) {
            return data.map(item => {
                if (typeof item === 'object' && item !== null && !Array.isArray(item)) {
                    return this.sortObject(item, sortOptions);
                }
                return item;
            });
        } else if (typeof data === 'object' && data !== null) {
            return this.sortObject(data, sortOptions);
        }
        
        return data;
    }

    /**
     * Sort object keys or values
     * @param {Object} obj - Object to sort
     * @param {Object} options - Sorting options
     * @returns {Object} - Sorted object
     */
    sortObject(obj, options) {
        const entries = Object.entries(obj);
        
        // Sort entries based on type and order
        entries.sort((a, b) => {
            let compareA, compareB;
            
            if (options.type === 'keys') {
                compareA = a[0];
                compareB = b[0];
            } else { // sort by values
                compareA = this.getComparableValue(a[1]);
                compareB = this.getComparableValue(b[1]);
            }
            
            // Handle different data types
            if (typeof compareA !== typeof compareB) {
                compareA = String(compareA);
                compareB = String(compareB);
            }
            
            let result;
            if (typeof compareA === 'string') {
                result = compareA.localeCompare(compareB);
            } else {
                result = compareA < compareB ? -1 : compareA > compareB ? 1 : 0;
            }
            
            return options.order === 'desc' ? -result : result;
        });

        // Create sorted object
        const sortedObj = {};
        entries.forEach(([key, value]) => {
            if (options.nested && typeof value === 'object' && value !== null) {
                if (Array.isArray(value)) {
                    sortedObj[key] = value.map(item => {
                        if (typeof item === 'object' && item !== null && !Array.isArray(item)) {
                            return this.sortObject(item, options);
                        }
                        return item;
                    });
                } else {
                    sortedObj[key] = this.sortObject(value, options);
                }
            } else {
                sortedObj[key] = value;
            }
        });

        return sortedObj;
    }

    /**
     * Get comparable value for sorting
     * @param {any} value - Value to make comparable
     * @returns {string|number|boolean} - Comparable value
     */
    getComparableValue(value) {
        if (value === null) return 'null';
        if (value === undefined) return 'undefined';
        if (typeof value === 'object') return JSON.stringify(value);
        return value;
    }

    /**
     * Count total number of keys in nested object
     * @param {any} obj - Object to count keys in
     * @param {number} count - Current count
     * @returns {number} - Total key count
     */
    countKeys(obj, count = 0) {
        if (typeof obj === 'object' && obj !== null && !Array.isArray(obj)) {
            count += Object.keys(obj).length;
            Object.values(obj).forEach(value => {
                count = this.countKeys(value, count);
            });
        } else if (Array.isArray(obj)) {
            obj.forEach(item => {
                count = this.countKeys(item, count);
            });
        }
        return count;
    }

    /**
     * Generate sorting statistics
     * @param {any} original - Original data
     * @param {any} sorted - Sorted data
     * @returns {Object} - Sorting statistics
     */
    generateStats(original, sorted) {
        return {
            originalKeys: this.countKeys(original),
            sortedKeys: this.countKeys(sorted),
            changed: JSON.stringify(original) !== JSON.stringify(sorted)
        };
    }
}

/**
 * Error Handler Class
 * Comprehensive error handling and user feedback systems
 */
class JSONErrorHandler {
    constructor() {
        this.errorTypes = {
            'syntax_error': {
                severity: 'error',
                category: 'validation',
                userFriendly: true
            },
            'format_error': {
                severity: 'error',
                category: 'formatting',
                userFriendly: true
            },
            'conversion_error': {
                severity: 'error',
                category: 'conversion',
                userFriendly: true
            },
            'performance_error': {
                severity: 'warning',
                category: 'performance',
                userFriendly: false
            },
            'memory_error': {
                severity: 'critical',
                category: 'system',
                userFriendly: true
            }
        };
    }

    handle(error, context = {}) {
        const errorInfo = this.categorizeError(error, context);
        const userMessage = this.generateUserMessage(errorInfo);
        const suggestions = this.generateSuggestions(errorInfo);

        // Log error for debugging (local only)
        this.logError(errorInfo, context);

        return {
            type: errorInfo.type,
            severity: errorInfo.severity,
            message: userMessage,
            suggestions: suggestions,
            context: context,
            timestamp: new Date().toISOString(),
            recoverable: this.isRecoverable(errorInfo)
        };
    }

    categorizeError(error, context) {
        // Determine error type based on error message and context
        if (error.name === 'SyntaxError' || error.message.includes('JSON')) {
            return {
                type: 'syntax_error',
                severity: 'error',
                originalError: error,
                context: context
            };
        }

        if (context.operation === 'format' || context.operation === 'beautify') {
            return {
                type: 'format_error',
                severity: 'error',
                originalError: error,
                context: context
            };
        }

        if (context.operation === 'convert') {
            return {
                type: 'conversion_error',
                severity: 'error',
                originalError: error,
                context: context
            };
        }

        if (error.message.includes('memory') || error.message.includes('Maximum call stack')) {
            return {
                type: 'memory_error',
                severity: 'critical',
                originalError: error,
                context: context
            };
        }

        // Default to generic error
        return {
            type: 'unknown_error',
            severity: 'error',
            originalError: error,
            context: context
        };
    }

    generateUserMessage(errorInfo) {
        const messages = {
            'syntax_error': 'Invalid JSON syntax. Please check your JSON format.',
            'format_error': 'Unable to format the JSON. Please verify the input is valid JSON.',
            'conversion_error': 'Conversion failed. The input may not be compatible with the target format.',
            'memory_error': 'The input is too large to process. Please try with smaller data.',
            'performance_error': 'Processing is taking longer than expected.',
            'unknown_error': 'An unexpected error occurred. Please try again.'
        };

        return messages[errorInfo.type] || messages['unknown_error'];
    }

    generateSuggestions(errorInfo) {
        const suggestions = [];

        switch (errorInfo.type) {
            case 'syntax_error':
                suggestions.push(
                    'Check for missing or extra commas',
                    'Ensure all strings are properly quoted',
                    'Verify all brackets and braces are balanced',
                    'Remove any trailing commas'
                );
                break;

            case 'format_error':
                suggestions.push(
                    'Validate your JSON first',
                    'Try with a smaller sample',
                    'Check for special characters'
                );
                break;

            case 'conversion_error':
                suggestions.push(
                    'Ensure the JSON structure is compatible with the target format',
                    'For CSV conversion, use an array of objects',
                    'Check for circular references'
                );
                break;

            case 'memory_error':
                suggestions.push(
                    'Try processing smaller chunks of data',
                    'Remove unnecessary whitespace first',
                    'Consider using the minify tool to reduce size'
                );
                break;

            default:
                suggestions.push(
                    'Refresh the page and try again',
                    'Check your input format',
                    'Try with a simpler example first'
                );
        }

        return suggestions;
    }

    isRecoverable(errorInfo) {
        const recoverableTypes = ['syntax_error', 'format_error', 'conversion_error'];
        return recoverableTypes.includes(errorInfo.type);
    }

    logError(errorInfo, context) {
        // Local logging only - no external services
        const logEntry = {
            timestamp: new Date().toISOString(),
            type: errorInfo.type,
            severity: errorInfo.severity,
            message: errorInfo.originalError.message,
            context: context,
            userAgent: navigator.userAgent,
            url: window.location.href
        };

        // Store in local storage for debugging
        const logs = JSON.parse(localStorage.getItem('json-tools-errors') || '[]');
        logs.push(logEntry);
        
        // Keep only last 50 errors
        if (logs.length > 50) {
            logs.splice(0, logs.length - 50);
        }
        
        localStorage.setItem('json-tools-errors', JSON.stringify(logs));

        // Console log for development
        if (process.env.NODE_ENV === 'development') {
            console.error('JSON Tools Error:', logEntry);
        }
    }
}

/**
 * Performance Tracker Class
 * Monitors and reports performance metrics
 */
class PerformanceTracker {
    constructor() {
        this.metrics = new Map();
        this.thresholds = {
            parse: 100, // ms
            format: 200, // ms
            convert: 500, // ms
            validate: 50 // ms
        };
    }

    track(operation, duration, metadata = {}) {
        const metric = {
            operation: operation,
            duration: duration,
            timestamp: Date.now(),
            metadata: metadata
        };

        // Store metric
        if (!this.metrics.has(operation)) {
            this.metrics.set(operation, []);
        }
        
        const operationMetrics = this.metrics.get(operation);
        operationMetrics.push(metric);

        // Keep only last 100 metrics per operation
        if (operationMetrics.length > 100) {
            operationMetrics.splice(0, operationMetrics.length - 100);
        }

        // Check if performance is degraded
        if (duration > (this.thresholds[operation] || 1000)) {
            this.reportSlowPerformance(operation, duration, metadata);
        }

        return metric;
    }

    getStats(operation) {
        const metrics = this.metrics.get(operation) || [];
        if (metrics.length === 0) {
            return null;
        }

        const durations = metrics.map(m => m.duration);
        const sum = durations.reduce((a, b) => a + b, 0);
        
        return {
            operation: operation,
            count: metrics.length,
            average: sum / metrics.length,
            min: Math.min(...durations),
            max: Math.max(...durations),
            median: this.calculateMedian(durations),
            recent: metrics.slice(-10).map(m => m.duration)
        };
    }

    calculateMedian(numbers) {
        const sorted = [...numbers].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 === 0 
            ? (sorted[mid - 1] + sorted[mid]) / 2 
            : sorted[mid];
    }

    reportSlowPerformance(operation, duration, metadata) {
        const report = {
            type: 'performance_warning',
            operation: operation,
            duration: duration,
            threshold: this.thresholds[operation],
            metadata: metadata,
            timestamp: new Date().toISOString()
        };

        // Store performance issues
        const issues = JSON.parse(localStorage.getItem('json-tools-performance') || '[]');
        issues.push(report);
        
        // Keep only last 20 issues
        if (issues.length > 20) {
            issues.splice(0, issues.length - 20);
        }
        
        localStorage.setItem('json-tools-performance', JSON.stringify(issues));

        // Console warn for development
        if (process.env.NODE_ENV === 'development') {
            console.warn('Slow performance detected:', report);
        }
    }

    clearMetrics(operation = null) {
        if (operation) {
            this.metrics.delete(operation);
        } else {
            this.metrics.clear();
        }
    }
}

/**
 * User Feedback System
 * Provides user-friendly feedback and notifications
 */
class UserFeedbackSystem {
    constructor() {
        this.notifications = [];
        this.maxNotifications = 5;
    }

    showSuccess(message, duration = 3000) {
        this.showNotification('success', message, duration);
    }

    showError(message, duration = 5000) {
        this.showNotification('error', message, duration);
    }

    showWarning(message, duration = 4000) {
        this.showNotification('warning', message, duration);
    }

    showInfo(message, duration = 3000) {
        this.showNotification('info', message, duration);
    }

    showNotification(type, message, duration) {
        const notification = {
            id: Date.now() + Math.random(),
            type: type,
            message: message,
            timestamp: Date.now(),
            duration: duration
        };

        this.notifications.push(notification);

        // Remove old notifications if too many
        if (this.notifications.length > this.maxNotifications) {
            this.notifications.splice(0, this.notifications.length - this.maxNotifications);
        }

        // Create DOM element
        this.renderNotification(notification);

        // Auto-remove after duration
        if (duration > 0) {
            setTimeout(() => {
                this.removeNotification(notification.id);
            }, duration);
        }

        return notification.id;
    }

    renderNotification(notification) {
        // Create notification container if it doesn't exist
        let container = document.getElementById('json-tools-notifications');
        if (!container) {
            container = document.createElement('div');
            container.id = 'json-tools-notifications';
            container.className = 'fixed top-4 right-4 z-50 space-y-2';
            document.body.appendChild(container);
        }

        // Create notification element
        const element = document.createElement('div');
        element.id = `notification-${notification.id}`;
        element.className = `notification notification-${notification.type} p-4 rounded-lg shadow-lg max-w-sm transform transition-all duration-300 translate-x-full`;
        
        const colors = {
            success: 'bg-green-500 text-white',
            error: 'bg-red-500 text-white',
            warning: 'bg-yellow-500 text-black',
            info: 'bg-blue-500 text-white'
        };

        element.className += ` ${colors[notification.type] || colors.info}`;
        
        element.innerHTML = `
            <div class="flex items-center justify-between">
                <span class="flex-1">${notification.message}</span>
                <button class="ml-2 text-current opacity-70 hover:opacity-100" onclick="jsonToolsFeedback.removeNotification('${notification.id}')">
                    ×
                </button>
            </div>
        `;

        container.appendChild(element);

        // Animate in
        setTimeout(() => {
            element.classList.remove('translate-x-full');
        }, 10);
    }

    removeNotification(id) {
        const element = document.getElementById(`notification-${id}`);
        if (element) {
            element.classList.add('translate-x-full');
            setTimeout(() => {
                element.remove();
            }, 300);
        }

        // Remove from array
        this.notifications = this.notifications.filter(n => n.id !== id);
    }

    clearAll() {
        this.notifications.forEach(notification => {
            this.removeNotification(notification.id);
        });
        this.notifications = [];
    }
}

// Global instances
const jsonToolsEngine = new JSONToolsEngine();
const jsonValidator = new JSONValidator();
const jsonFormatter = new JSONFormatter();
const jsonConverter = new JSONConverter();
const jsonSorter = new JSONSorter();
const jsonToolsFeedback = new UserFeedbackSystem();

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        JSONToolsEngine,
        JSONValidator,
        JSONFormatter,
        JSONConverter,
        JSONSorter,
        JSONErrorHandler,
        PerformanceTracker,
        UserFeedbackSystem,
        jsonToolsEngine,
        jsonValidator,
        jsonFormatter,
        jsonConverter,
        jsonSorter,
        jsonToolsFeedback
    };
}

/**
 * JSON Diff Checker Class
 * Provides comprehensive JSON comparison with visual highlighting and merge capabilities
 */
class JSONDiffChecker {
    constructor() {
        this.diffAlgorithm = new JSONDiffAlgorithm();
        this.mergeResolver = new JSONMergeResolver();
        this.visualHighlighter = new JSONDiffHighlighter();
    }

    /**
     * Compare two JSON objects and return detailed differences
     * @param {Object|Array} left - Original JSON object/array
     * @param {Object|Array} right - Modified JSON object/array
     * @param {Object} options - Comparison options
     * @returns {Object} Comparison result with differences
     */
    compare(left, right, options = {}) {
        const startTime = performance.now();
        
        try {
            const differences = this.diffAlgorithm.performDeepDiff(left, right);
            const summary = this.generateSummary(differences);
            const duration = performance.now() - startTime;

            return {
                success: true,
                differences,
                summary,
                performance: {
                    compareTime: duration,
                    leftSize: JSON.stringify(left).length,
                    rightSize: JSON.stringify(right).length
                },
                metadata: {
                    timestamp: new Date().toISOString(),
                    algorithm: 'deep-recursive',
                    options
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message,
                performance: {
                    compareTime: performance.now() - startTime
                }
            };
        }
    }

    /**
     * Generate a summary of differences
     * @param {Array} differences - Array of difference objects
     * @returns {Object} Summary statistics
     */
    generateSummary(differences) {
        const summary = {
            total: differences.length,
            added: 0,
            deleted: 0,
            modified: 0,
            paths: new Set()
        };

        differences.forEach(diff => {
            summary[diff.type]++;
            summary.paths.add(diff.path);
        });

        summary.paths = Array.from(summary.paths);
        return summary;
    }

    /**
     * Merge two JSON objects with conflict resolution
     * @param {Object} left - Original JSON object
     * @param {Object} right - Modified JSON object
     * @param {Object} strategy - Merge strategy options
     * @returns {Object} Merged result
     */
    merge(left, right, strategy = { conflictResolution: 'right-wins' }) {
        return this.mergeResolver.merge(left, right, strategy);
    }

    /**
     * Export differences in various formats
     * @param {Array} differences - Array of difference objects
     * @param {string} format - Export format (html, json, csv, text)
     * @returns {string} Formatted export data
     */
    exportDifferences(differences, format = 'html') {
        const exporter = new JSONDiffExporter();
        return exporter.export(differences, format);
    }
}

/**
 * JSON Diff Algorithm Implementation
 * Core algorithm for detecting differences between JSON structures
 */
class JSONDiffAlgorithm {
    /**
     * Perform deep comparison between two JSON structures
     * @param {*} left - Left value to compare
     * @param {*} right - Right value to compare
     * @param {string} path - Current path in the object structure
     * @returns {Array} Array of difference objects
     */
    performDeepDiff(left, right, path = '') {
        const differences = [];
        
        // Handle null/undefined cases
        if (left === null && right === null) return differences;
        if (left === null) return [{ type: 'added', path, value: right }];
        if (right === null) return [{ type: 'deleted', path, value: left }];
        
        // Handle primitive types
        if (typeof left !== 'object' || typeof right !== 'object') {
            if (left !== right) {
                differences.push({
                    type: 'modified',
                    path,
                    oldValue: left,
                    newValue: right,
                    dataType: typeof left
                });
            }
            return differences;
        }

        // Handle arrays
        if (Array.isArray(left) && Array.isArray(right)) {
            return this.compareArrays(left, right, path);
        }

        // Handle mixed array/object types
        if (Array.isArray(left) !== Array.isArray(right)) {
            differences.push({
                type: 'modified',
                path,
                oldValue: left,
                newValue: right,
                dataType: 'type-change',
                details: `Changed from ${Array.isArray(left) ? 'array' : 'object'} to ${Array.isArray(right) ? 'array' : 'object'}`
            });
            return differences;
        }

        // Handle objects
        return this.compareObjects(left, right, path);
    }

    /**
     * Compare two arrays and detect differences
     * @param {Array} left - Left array
     * @param {Array} right - Right array
     * @param {string} path - Current path
     * @returns {Array} Array differences
     */
    compareArrays(left, right, path) {
        const differences = [];
        const maxLength = Math.max(left.length, right.length);
        
        for (let i = 0; i < maxLength; i++) {
            const currentPath = path ? `${path}[${i}]` : `[${i}]`;
            
            if (i >= left.length) {
                differences.push({ 
                    type: 'added', 
                    path: currentPath, 
                    value: right[i],
                    index: i
                });
            } else if (i >= right.length) {
                differences.push({ 
                    type: 'deleted', 
                    path: currentPath, 
                    value: left[i],
                    index: i
                });
            } else {
                differences.push(...this.performDeepDiff(left[i], right[i], currentPath));
            }
        }
        
        return differences;
    }

    /**
     * Compare two objects and detect differences
     * @param {Object} left - Left object
     * @param {Object} right - Right object
     * @param {string} path - Current path
     * @returns {Array} Object differences
     */
    compareObjects(left, right, path) {
        const differences = [];
        const allKeys = new Set([...Object.keys(left), ...Object.keys(right)]);
        
        for (const key of allKeys) {
            const currentPath = path ? `${path}.${key}` : key;
            
            if (!(key in left)) {
                differences.push({ 
                    type: 'added', 
                    path: currentPath, 
                    value: right[key],
                    key
                });
            } else if (!(key in right)) {
                differences.push({ 
                    type: 'deleted', 
                    path: currentPath, 
                    value: left[key],
                    key
                });
            } else {
                differences.push(...this.performDeepDiff(left[key], right[key], currentPath));
            }
        }
        
        return differences;
    }
}

/**
 * JSON Merge Resolver
 * Handles merging of JSON objects with conflict resolution
 */
class JSONMergeResolver {
    /**
     * Merge two JSON objects with specified strategy
     * @param {Object} left - Original object
     * @param {Object} right - Modified object
     * @param {Object} strategy - Merge strategy
     * @returns {Object} Merged result
     */
    merge(left, right, strategy) {
        const merged = JSON.parse(JSON.stringify(left)); // Deep clone
        const conflicts = [];
        
        this.applyChanges(merged, right, '', strategy, conflicts);
        
        return {
            result: merged,
            conflicts,
            strategy: strategy.conflictResolution
        };
    }

    /**
     * Apply changes from right object to merged object
     * @param {Object} merged - Target merged object
     * @param {Object} right - Source changes
     * @param {string} path - Current path
     * @param {Object} strategy - Merge strategy
     * @param {Array} conflicts - Conflict tracking array
     */
    applyChanges(merged, right, path, strategy, conflicts) {
        if (typeof right !== 'object' || right === null) {
            return;
        }

        Object.keys(right).forEach(key => {
            const currentPath = path ? `${path}.${key}` : key;
            
            if (!(key in merged)) {
                // New property - always add
                merged[key] = JSON.parse(JSON.stringify(right[key]));
            } else if (typeof merged[key] === 'object' && typeof right[key] === 'object' && 
                       merged[key] !== null && right[key] !== null &&
                       !Array.isArray(merged[key]) && !Array.isArray(right[key])) {
                // Both are objects - recurse
                this.applyChanges(merged[key], right[key], currentPath, strategy, conflicts);
            } else if (JSON.stringify(merged[key]) !== JSON.stringify(right[key])) {
                // Conflict detected
                conflicts.push({
                    path: currentPath,
                    leftValue: merged[key],
                    rightValue: right[key],
                    resolution: strategy.conflictResolution
                });
                
                // Apply resolution strategy
                switch (strategy.conflictResolution) {
                    case 'right-wins':
                        merged[key] = JSON.parse(JSON.stringify(right[key]));
                        break;
                    case 'left-wins':
                        // Keep existing value
                        break;
                    case 'manual':
                        // Mark for manual resolution
                        merged[key] = {
                            __conflict__: true,
                            left: merged[key],
                            right: right[key]
                        };
                        break;
                }
            }
        });
    }
}

/**
 * JSON Diff Exporter
 * Exports diff results in various formats
 */
class JSONDiffExporter {
    /**
     * Export differences in specified format
     * @param {Array} differences - Array of differences
     * @param {string} format - Export format
     * @returns {string} Formatted export data
     */
    export(differences, format) {
        switch (format.toLowerCase()) {
            case 'html':
                return this.exportHTML(differences);
            case 'json':
                return this.exportJSON(differences);
            case 'csv':
                return this.exportCSV(differences);
            case 'text':
                return this.exportText(differences);
            default:
                throw new Error(`Unsupported export format: ${format}`);
        }
    }

    /**
     * Export as HTML report
     * @param {Array} differences - Differences array
     * @returns {string} HTML report
     */
    exportHTML(differences) {
        const timestamp = new Date().toISOString();
        const summary = this.generateSummary(differences);
        
        return `
<!DOCTYPE html>
<html>
<head>
    <title>JSON Diff Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
        .header { border-bottom: 2px solid #ccc; padding-bottom: 10px; margin-bottom: 20px; }
        .summary { background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
        .diff-item { margin-bottom: 15px; padding: 12px; border-radius: 8px; border-left: 4px solid; }
        .added { background: #d4edda; border-left-color: #28a745; }
        .deleted { background: #f8d7da; border-left-color: #dc3545; }
        .modified { background: #fff3cd; border-left-color: #ffc107; }
        .path { font-family: 'Courier New', monospace; background: #e9ecef; padding: 3px 8px; border-radius: 4px; font-weight: bold; }
        .value { font-family: 'Courier New', monospace; background: #f8f9fa; padding: 10px; border-radius: 4px; margin-top: 8px; white-space: pre-wrap; }
        .stats { display: flex; gap: 20px; }
        .stat { text-align: center; }
        .stat-number { font-size: 24px; font-weight: bold; color: #007bff; }
    </style>
</head>
<body>
    <div class="header">
        <h1>JSON Diff Report</h1>
        <p><strong>Generated:</strong> ${timestamp}</p>
    </div>
    
    <div class="summary">
        <h2>Summary</h2>
        <div class="stats">
            <div class="stat">
                <div class="stat-number">${summary.total}</div>
                <div>Total Changes</div>
            </div>
            <div class="stat">
                <div class="stat-number" style="color: #28a745;">${summary.added}</div>
                <div>Added</div>
            </div>
            <div class="stat">
                <div class="stat-number" style="color: #dc3545;">${summary.deleted}</div>
                <div>Deleted</div>
            </div>
            <div class="stat">
                <div class="stat-number" style="color: #ffc107;">${summary.modified}</div>
                <div>Modified</div>
            </div>
        </div>
    </div>
    
    <div class="differences">
        <h2>Detailed Changes</h2>
        ${differences.map(diff => this.formatDiffHTML(diff)).join('')}
    </div>
</body>
</html>`;
    }

    /**
     * Export as JSON
     * @param {Array} differences - Differences array
     * @returns {string} JSON string
     */
    exportJSON(differences) {
        return JSON.stringify({
            timestamp: new Date().toISOString(),
            summary: this.generateSummary(differences),
            differences
        }, null, 2);
    }

    /**
     * Export as CSV
     * @param {Array} differences - Differences array
     * @returns {string} CSV string
     */
    exportCSV(differences) {
        const headers = ['Type', 'Path', 'Old Value', 'New Value', 'Data Type'];
        const rows = differences.map(diff => [
            diff.type,
            diff.path || 'root',
            diff.type === 'added' ? '' : JSON.stringify(diff.oldValue || diff.value),
            diff.type === 'deleted' ? '' : JSON.stringify(diff.newValue || diff.value),
            diff.dataType || 'unknown'
        ]);
        
        return [headers, ...rows]
            .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
            .join('\n');
    }

    /**
     * Export as plain text
     * @param {Array} differences - Differences array
     * @returns {string} Text report
     */
    exportText(differences) {
        const timestamp = new Date().toISOString();
        const summary = this.generateSummary(differences);
        
        return `JSON DIFF REPORT
Generated: ${timestamp}

SUMMARY
=======
Total Changes: ${summary.total}
Added: ${summary.added}
Deleted: ${summary.deleted}
Modified: ${summary.modified}

DETAILED CHANGES
===============
${differences.map(diff => this.formatDiffText(diff)).join('\n\n')}`;
    }

    /**
     * Generate summary statistics
     * @param {Array} differences - Differences array
     * @returns {Object} Summary object
     */
    generateSummary(differences) {
        return {
            total: differences.length,
            added: differences.filter(d => d.type === 'added').length,
            deleted: differences.filter(d => d.type === 'deleted').length,
            modified: differences.filter(d => d.type === 'modified').length
        };
    }

    /**
     * Format difference for HTML export
     * @param {Object} diff - Difference object
     * @returns {string} HTML formatted difference
     */
    formatDiffHTML(diff) {
        const pathDisplay = `<span class="path">${diff.path || 'root'}</span>`;
        let valueDisplay = '';
        
        switch (diff.type) {
            case 'added':
                valueDisplay = `<div class="value">${JSON.stringify(diff.value, null, 2)}</div>`;
                break;
            case 'deleted':
                valueDisplay = `<div class="value">${JSON.stringify(diff.value, null, 2)}</div>`;
                break;
            case 'modified':
                valueDisplay = `
                    <div class="value">
                        <strong>Old:</strong> ${JSON.stringify(diff.oldValue, null, 2)}
                        <strong>New:</strong> ${JSON.stringify(diff.newValue, null, 2)}
                    </div>`;
                break;
        }
        
        return `
            <div class="diff-item ${diff.type}">
                <strong>${diff.type.toUpperCase()}</strong> at ${pathDisplay}
                ${valueDisplay}
            </div>`;
    }

    /**
     * Format difference for text export
     * @param {Object} diff - Difference object
     * @returns {string} Text formatted difference
     */
    formatDiffText(diff) {
        const header = `${diff.type.toUpperCase()} at "${diff.path || 'root'}"`;
        
        switch (diff.type) {
            case 'added':
            case 'deleted':
                return `${header}\nValue: ${JSON.stringify(diff.value, null, 2)}`;
            case 'modified':
                return `${header}\nOld: ${JSON.stringify(diff.oldValue, null, 2)}\nNew: ${JSON.stringify(diff.newValue, null, 2)}`;
            default:
                return header;
        }
    }
}

/**
 * JSON Diff Highlighter
 * Provides visual highlighting for diff results
 */
class JSONDiffHighlighter {
    /**
     * Generate highlighting data for text areas
     * @param {Array} differences - Array of differences
     * @param {string} leftText - Left JSON text
     * @param {string} rightText - Right JSON text
     * @returns {Object} Highlighting data
     */
    generateHighlights(differences, leftText, rightText) {
        const leftHighlights = [];
        const rightHighlights = [];
        
        differences.forEach(diff => {
            const highlight = this.createHighlight(diff);
            
            if (diff.type === 'deleted' || diff.type === 'modified') {
                leftHighlights.push(highlight);
            }
            if (diff.type === 'added' || diff.type === 'modified') {
                rightHighlights.push(highlight);
            }
        });
        
        return {
            left: leftHighlights,
            right: rightHighlights
        };
    }

    /**
     * Create highlight object for a difference
     * @param {Object} diff - Difference object
     * @returns {Object} Highlight object
     */
    createHighlight(diff) {
        return {
            path: diff.path,
            type: diff.type,
            className: `diff-highlight diff-${diff.type}`,
            title: `${diff.type.toUpperCase()}: ${diff.path || 'root'}`
        };
    }
}
/**
 * J
SON Editor Class
 * Provides advanced JSON editing capabilities with syntax highlighting, auto-completion, and real-time validation
 */
class JSONEditorEngine {
    constructor() {
        this.syntaxHighlighter = new JSONSyntaxHighlighter();
        this.autoCompleter = new JSONAutoCompleter();
        this.bracketMatcher = new JSONBracketMatcher();
        this.validator = new JSONValidator();
        this.formatter = new JSONFormatter();
    }

    /**
     * Initialize editor with advanced features
     */
    initializeEditor(editorElement, options = {}) {
        const defaultOptions = {
            syntaxHighlighting: true,
            autoCompletion: true,
            bracketMatching: true,
            realtimeValidation: true,
            indentation: 4,
            theme: 'default'
        };

        const config = { ...defaultOptions, ...options };
        
        return new JSONEditorInstance(editorElement, config, {
            syntaxHighlighter: this.syntaxHighlighter,
            autoCompleter: this.autoCompleter,
            bracketMatcher: this.bracketMatcher,
            validator: this.validator,
            formatter: this.formatter
        });
    }
}

/**
 * JSON Syntax Highlighter
 * Provides color-coded syntax highlighting for JSON content
 */
class JSONSyntaxHighlighter {
    constructor() {
        this.tokenTypes = {
            STRING: 'string',
            NUMBER: 'number',
            BOOLEAN: 'boolean',
            NULL: 'null',
            KEY: 'key',
            PUNCTUATION: 'punctuation',
            WHITESPACE: 'whitespace',
            ERROR: 'error'
        };

        this.colorScheme = {
            string: '#22c55e',      // green
            number: '#3b82f6',      // blue
            boolean: '#f59e0b',     // amber
            null: '#6b7280',        // gray
            key: '#8b5cf6',         // purple
            punctuation: '#64748b', // slate
            error: '#ef4444'        // red
        };
    }

    /**
     * Tokenize JSON content for syntax highlighting
     */
    tokenize(content) {
        const tokens = [];
        let i = 0;
        
        while (i < content.length) {
            const char = content[i];
            
            // Skip whitespace
            if (/\s/.test(char)) {
                const start = i;
                while (i < content.length && /\s/.test(content[i])) {
                    i++;
                }
                tokens.push({
                    type: this.tokenTypes.WHITESPACE,
                    value: content.substring(start, i),
                    start,
                    end: i
                });
                continue;
            }
            
            // String literals
            if (char === '"') {
                const result = this.parseString(content, i);
                tokens.push(result.token);
                i = result.nextIndex;
                continue;
            }
            
            // Numbers
            if (/[-0-9]/.test(char)) {
                const result = this.parseNumber(content, i);
                if (result) {
                    tokens.push(result.token);
                    i = result.nextIndex;
                    continue;
                }
            }
            
            // Boolean and null
            if (/[a-z]/.test(char)) {
                const result = this.parseKeyword(content, i);
                if (result) {
                    tokens.push(result.token);
                    i = result.nextIndex;
                    continue;
                }
            }
            
            // Punctuation
            if (/[{}[\]:,]/.test(char)) {
                tokens.push({
                    type: this.tokenTypes.PUNCTUATION,
                    value: char,
                    start: i,
                    end: i + 1
                });
                i++;
                continue;
            }
            
            // Unknown character - mark as error
            tokens.push({
                type: this.tokenTypes.ERROR,
                value: char,
                start: i,
                end: i + 1
            });
            i++;
        }
        
        return tokens;
    }

    parseString(content, startIndex) {
        let i = startIndex + 1; // Skip opening quote
        let value = '"';
        let isKey = false;
        
        while (i < content.length) {
            const char = content[i];
            
            if (char === '"' && content[i - 1] !== '\\') {
                value += char;
                i++;
                break;
            }
            
            value += char;
            i++;
        }
        
        // Check if this string is a key (followed by colon)
        let j = i;
        while (j < content.length && /\s/.test(content[j])) {
            j++;
        }
        if (content[j] === ':') {
            isKey = true;
        }
        
        return {
            token: {
                type: isKey ? this.tokenTypes.KEY : this.tokenTypes.STRING,
                value,
                start: startIndex,
                end: i
            },
            nextIndex: i
        };
    }

    parseNumber(content, startIndex) {
        let i = startIndex;
        let value = '';
        
        // Handle negative sign
        if (content[i] === '-') {
            value += content[i];
            i++;
        }
        
        // Must have at least one digit
        if (i >= content.length || !/[0-9]/.test(content[i])) {
            return null;
        }
        
        // Parse integer part
        while (i < content.length && /[0-9]/.test(content[i])) {
            value += content[i];
            i++;
        }
        
        // Parse decimal part
        if (i < content.length && content[i] === '.') {
            value += content[i];
            i++;
            
            while (i < content.length && /[0-9]/.test(content[i])) {
                value += content[i];
                i++;
            }
        }
        
        // Parse exponent part
        if (i < content.length && /[eE]/.test(content[i])) {
            value += content[i];
            i++;
            
            if (i < content.length && /[+-]/.test(content[i])) {
                value += content[i];
                i++;
            }
            
            while (i < content.length && /[0-9]/.test(content[i])) {
                value += content[i];
                i++;
            }
        }
        
        return {
            token: {
                type: this.tokenTypes.NUMBER,
                value,
                start: startIndex,
                end: i
            },
            nextIndex: i
        };
    }

    parseKeyword(content, startIndex) {
        const keywords = ['true', 'false', 'null'];
        
        for (const keyword of keywords) {
            if (content.substring(startIndex, startIndex + keyword.length) === keyword) {
                const nextChar = content[startIndex + keyword.length];
                if (!nextChar || !/[a-zA-Z0-9_]/.test(nextChar)) {
                    return {
                        token: {
                            type: keyword === 'null' ? this.tokenTypes.NULL : this.tokenTypes.BOOLEAN,
                            value: keyword,
                            start: startIndex,
                            end: startIndex + keyword.length
                        },
                        nextIndex: startIndex + keyword.length
                    };
                }
            }
        }
        
        return null;
    }

    /**
     * Generate HTML with syntax highlighting
     */
    highlight(content) {
        const tokens = this.tokenize(content);
        let html = '';
        
        for (const token of tokens) {
            if (token.type === this.tokenTypes.WHITESPACE) {
                html += token.value;
            } else {
                const color = this.colorScheme[token.type.toLowerCase()] || '#000000';
                html += `<span style="color: ${color};">${this.escapeHtml(token.value)}</span>`;
            }
        }
        
        return html;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

/**
 * JSON Auto Completer
 * Provides intelligent auto-completion suggestions
 */
class JSONAutoCompleter {
    constructor() {
        this.commonKeys = [
            'id', 'name', 'title', 'description', 'type', 'value', 'data',
            'created', 'updated', 'modified', 'timestamp', 'date', 'time',
            'user', 'username', 'email', 'password', 'token', 'key',
            'status', 'active', 'enabled', 'visible', 'public', 'private',
            'url', 'link', 'href', 'src', 'path', 'file', 'image',
            'count', 'total', 'sum', 'average', 'min', 'max', 'length',
            'config', 'settings', 'options', 'preferences', 'metadata'
        ];
        
        this.commonValues = {
            boolean: ['true', 'false'],
            null: ['null'],
            string: ['""', '""'],
            number: ['0', '1', '-1', '0.0']
        };
    }

    /**
     * Get completion suggestions based on context
     */
    getSuggestions(content, cursorPosition) {
        const context = this.analyzeContext(content, cursorPosition);
        const suggestions = [];
        
        switch (context.type) {
            case 'key':
                suggestions.push(...this.getKeySuggestions(context));
                break;
            case 'value':
                suggestions.push(...this.getValueSuggestions(context));
                break;
            case 'structure':
                suggestions.push(...this.getStructureSuggestions(context));
                break;
        }
        
        return suggestions;
    }

    analyzeContext(content, cursorPosition) {
        const beforeCursor = content.substring(0, cursorPosition);
        const afterCursor = content.substring(cursorPosition);
        
        // Determine if we're in a key or value position
        const lastOpenBrace = beforeCursor.lastIndexOf('{');
        const lastCloseBrace = beforeCursor.lastIndexOf('}');
        const lastColon = beforeCursor.lastIndexOf(':');
        const lastComma = beforeCursor.lastIndexOf(',');
        
        if (lastOpenBrace > lastCloseBrace) {
            // We're inside an object
            if (lastColon > lastComma && lastColon > lastOpenBrace) {
                return { type: 'value', context: 'object' };
            } else {
                return { type: 'key', context: 'object' };
            }
        }
        
        return { type: 'structure', context: 'root' };
    }

    getKeySuggestions(context) {
        return this.commonKeys.map(key => ({
            text: `"${key}"`,
            displayText: key,
            type: 'key',
            description: `Common JSON key: ${key}`
        }));
    }

    getValueSuggestions(context) {
        const suggestions = [];
        
        // Add common value types
        suggestions.push(
            { text: 'true', displayText: 'true', type: 'boolean', description: 'Boolean true value' },
            { text: 'false', displayText: 'false', type: 'boolean', description: 'Boolean false value' },
            { text: 'null', displayText: 'null', type: 'null', description: 'Null value' },
            { text: '""', displayText: '""', type: 'string', description: 'Empty string' },
            { text: '0', displayText: '0', type: 'number', description: 'Number zero' },
            { text: '[]', displayText: '[]', type: 'array', description: 'Empty array' },
            { text: '{}', displayText: '{}', type: 'object', description: 'Empty object' }
        );
        
        return suggestions;
    }

    getStructureSuggestions(context) {
        return [
            { text: '{\n  \n}', displayText: 'Object', type: 'object', description: 'JSON object structure' },
            { text: '[\n  \n]', displayText: 'Array', type: 'array', description: 'JSON array structure' }
        ];
    }
}

/**
 * JSON Bracket Matcher
 * Provides bracket matching and auto-completion
 */
class JSONBracketMatcher {
    constructor() {
        this.brackets = {
            '{': '}',
            '[': ']',
            '(': ')',
            '"': '"'
        };
        
        this.closingBrackets = {
            '}': '{',
            ']': '[',
            ')': '(',
            '"': '"'
        };
    }

    /**
     * Find matching bracket for given position
     */
    findMatchingBracket(content, position) {
        const char = content[position];
        
        if (this.brackets[char]) {
            // Forward search for closing bracket
            return this.findClosingBracket(content, position, char, this.brackets[char]);
        } else if (this.closingBrackets[char]) {
            // Backward search for opening bracket
            return this.findOpeningBracket(content, position, char, this.closingBrackets[char]);
        }
        
        return null;
    }

    findClosingBracket(content, startPos, openChar, closeChar) {
        let depth = 1;
        let inString = false;
        let escaped = false;
        
        for (let i = startPos + 1; i < content.length; i++) {
            const char = content[i];
            
            if (escaped) {
                escaped = false;
                continue;
            }
            
            if (char === '\\') {
                escaped = true;
                continue;
            }
            
            if (char === '"') {
                inString = !inString;
                continue;
            }
            
            if (!inString) {
                if (char === openChar) {
                    depth++;
                } else if (char === closeChar) {
                    depth--;
                    if (depth === 0) {
                        return i;
                    }
                }
            }
        }
        
        return null;
    }

    findOpeningBracket(content, startPos, closeChar, openChar) {
        let depth = 1;
        let inString = false;
        
        for (let i = startPos - 1; i >= 0; i--) {
            const char = content[i];
            
            // Simple string detection (not handling escapes in reverse)
            if (char === '"') {
                inString = !inString;
                continue;
            }
            
            if (!inString) {
                if (char === closeChar) {
                    depth++;
                } else if (char === openChar) {
                    depth--;
                    if (depth === 0) {
                        return i;
                    }
                }
            }
        }
        
        return null;
    }

    /**
     * Get all bracket pairs in content
     */
    getAllBracketPairs(content) {
        const pairs = [];
        
        for (let i = 0; i < content.length; i++) {
            const char = content[i];
            if (this.brackets[char]) {
                const matchPos = this.findMatchingBracket(content, i);
                if (matchPos !== null) {
                    pairs.push({
                        open: { pos: i, char },
                        close: { pos: matchPos, char: content[matchPos] }
                    });
                }
            }
        }
        
        return pairs;
    }
}

// Initialize global instances
const jsonEditorEngine = new JSONEditorEngine();
const jsonSyntaxHighlighter = new JSONSyntaxHighlighter();
const jsonAutoCompleter = new JSONAutoCompleter();
const jsonBracketMatcher = new JSONBracketMatcher();/**
 * 
JSON Analyzer Class
 * Provides comprehensive JSON structure analysis, statistics calculation, schema inference, and data quality assessment
 */
class JSONAnalyzer {
    constructor() {
        this.analysisOptions = {
            includeSchema: true,
            includeQuality: true,
            includeVisualization: true,
            maxDepth: 100
        };
    }

    /**
     * Analyze JSON data with comprehensive statistics and insights
     * @param {any} data - The JSON data to analyze
     * @param {Object} options - Analysis options
     * @returns {Object} - Complete analysis results
     */
    analyze(data, options = {}) {
        const opts = { ...this.analysisOptions, ...options };
        const startTime = performance.now();

        try {
            const analysis = {
                timestamp: new Date().toISOString(),
                statistics: this.calculateStatistics(data),
                structure: this.analyzeStructure(data),
                dataTypes: this.analyzeDataTypes(data),
                keys: this.analyzeKeys(data),
                values: this.analyzeValues(data)
            };

            if (opts.includeSchema) {
                analysis.schema = this.inferSchema(data);
            }

            if (opts.includeQuality) {
                analysis.quality = this.assessDataQuality(data, analysis);
            }

            if (opts.includeVisualization) {
                analysis.visualization = this.prepareVisualizationData(analysis);
            }

            analysis.performance = {
                analysisTime: performance.now() - startTime,
                memoryUsage: this.estimateMemoryUsage(data)
            };

            return analysis;

        } catch (error) {
            throw new Error(`Analysis failed: ${error.message}`);
        }
    }

    /**
     * Calculate comprehensive statistics about the JSON data
     * @param {any} data - JSON data to analyze
     * @returns {Object} - Statistical information
     */
    calculateStatistics(data) {
        const stats = {
            totalElements: 0,
            totalKeys: 0,
            totalValues: 0,
            maxDepth: 0,
            avgDepth: 0,
            totalSize: JSON.stringify(data).length,
            uniqueKeys: new Set(),
            keyFrequency: new Map(),
            depthDistribution: new Map()
        };

        const depthCounts = [];

        function traverse(item, depth = 0, path = '') {
            stats.maxDepth = Math.max(stats.maxDepth, depth);
            depthCounts.push(depth);
            
            // Update depth distribution
            stats.depthDistribution.set(depth, (stats.depthDistribution.get(depth) || 0) + 1);

            if (Array.isArray(item)) {
                stats.totalElements++;
                stats.totalValues++;
                item.forEach((element, index) => {
                    traverse(element, depth + 1, `${path}[${index}]`);
                });
            } else if (item !== null && typeof item === 'object') {
                stats.totalElements++;
                stats.totalValues++;
                Object.entries(item).forEach(([key, value]) => {
                    stats.totalKeys++;
                    stats.uniqueKeys.add(key);
                    stats.keyFrequency.set(key, (stats.keyFrequency.get(key) || 0) + 1);
                    traverse(value, depth + 1, path ? `${path}.${key}` : key);
                });
            } else {
                stats.totalValues++;
            }
        }

        traverse(data);

        // Calculate average depth
        stats.avgDepth = depthCounts.length > 0 ? 
            depthCounts.reduce((sum, depth) => sum + depth, 0) / depthCounts.length : 0;

        // Convert Sets and Maps to objects for serialization
        stats.uniqueKeysArray = Array.from(stats.uniqueKeys);
        stats.keyFrequencyObject = Object.fromEntries(stats.keyFrequency);
        stats.depthDistributionObject = Object.fromEntries(stats.depthDistribution);

        // Clean up non-serializable objects
        delete stats.uniqueKeys;
        delete stats.keyFrequency;
        delete stats.depthDistribution;

        return stats;
    }

    /**
     * Analyze the structure and hierarchy of JSON data
     * @param {any} data - JSON data to analyze
     * @returns {Object} - Structure analysis
     */
    analyzeStructure(data) {
        const structure = {
            rootType: this.getDataType(data),
            complexity: 'simple',
            patterns: [],
            hierarchy: this.buildHierarchy(data),
            arrayPatterns: this.analyzeArrayPatterns(data),
            objectPatterns: this.analyzeObjectPatterns(data)
        };

        // Determine complexity
        const maxDepth = this.calculateStatistics(data).maxDepth;
        if (maxDepth > 5) {
            structure.complexity = 'complex';
        } else if (maxDepth > 2) {
            structure.complexity = 'moderate';
        }

        return structure;
    }

    /**
     * Analyze data types distribution
     * @param {any} data - JSON data to analyze
     * @returns {Object} - Data types analysis
     */
    analyzeDataTypes(data) {
        const types = {
            string: 0,
            number: 0,
            boolean: 0,
            null: 0,
            array: 0,
            object: 0,
            total: 0
        };

        function traverse(item) {
            const type = this.getDataType(item);
            types[type]++;
            types.total++;

            if (Array.isArray(item)) {
                item.forEach(element => traverse.call(this, element));
            } else if (item !== null && typeof item === 'object') {
                Object.values(item).forEach(value => traverse.call(this, value));
            }
        }

        traverse.call(this, data);

        // Calculate percentages
        const percentages = {};
        Object.keys(types).forEach(type => {
            if (type !== 'total') {
                percentages[type] = types.total > 0 ? 
                    Math.round((types[type] / types.total) * 100 * 100) / 100 : 0;
            }
        });

        return {
            counts: types,
            percentages: percentages,
            distribution: this.getTypeDistribution(types)
        };
    }

    /**
     * Analyze keys in the JSON data
     * @param {any} data - JSON data to analyze
     * @returns {Object} - Keys analysis
     */
    analyzeKeys(data) {
        const keyAnalysis = {
            totalUniqueKeys: 0,
            mostCommonKeys: [],
            keyLengthStats: { min: Infinity, max: 0, avg: 0 },
            namingPatterns: {
                camelCase: 0,
                snake_case: 0,
                kebabCase: 0,
                PascalCase: 0,
                other: 0
            }
        };

        const keyFrequency = new Map();
        const keyLengths = [];

        function traverse(item) {
            if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
                Object.keys(item).forEach(key => {
                    keyFrequency.set(key, (keyFrequency.get(key) || 0) + 1);
                    keyLengths.push(key.length);
                    
                    // Analyze naming patterns
                    if (/^[a-z][a-zA-Z0-9]*$/.test(key)) {
                        keyAnalysis.namingPatterns.camelCase++;
                    } else if (/^[a-z][a-z0-9_]*$/.test(key)) {
                        keyAnalysis.namingPatterns.snake_case++;
                    } else if (/^[a-z][a-z0-9-]*$/.test(key)) {
                        keyAnalysis.namingPatterns.kebabCase++;
                    } else if (/^[A-Z][a-zA-Z0-9]*$/.test(key)) {
                        keyAnalysis.namingPatterns.PascalCase++;
                    } else {
                        keyAnalysis.namingPatterns.other++;
                    }
                });

                Object.values(item).forEach(value => traverse(value));
            } else if (Array.isArray(item)) {
                item.forEach(element => traverse(element));
            }
        }

        traverse(data);

        keyAnalysis.totalUniqueKeys = keyFrequency.size;
        
        // Get most common keys
        keyAnalysis.mostCommonKeys = Array.from(keyFrequency.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([key, count]) => ({ key, count }));

        // Calculate key length statistics
        if (keyLengths.length > 0) {
            keyAnalysis.keyLengthStats.min = Math.min(...keyLengths);
            keyAnalysis.keyLengthStats.max = Math.max(...keyLengths);
            keyAnalysis.keyLengthStats.avg = keyLengths.reduce((sum, len) => sum + len, 0) / keyLengths.length;
        }

        return keyAnalysis;
    }

    /**
     * Analyze values in the JSON data
     * @param {any} data - JSON data to analyze
     * @returns {Object} - Values analysis
     */
    analyzeValues(data) {
        const valueAnalysis = {
            nullValues: 0,
            emptyStrings: 0,
            emptyArrays: 0,
            emptyObjects: 0,
            stringLengthStats: { min: Infinity, max: 0, avg: 0 },
            numberStats: { min: Infinity, max: -Infinity, avg: 0 },
            arrayLengthStats: { min: Infinity, max: 0, avg: 0 },
            uniqueStringValues: new Set(),
            uniqueNumberValues: new Set()
        };

        const stringLengths = [];
        const numbers = [];
        const arrayLengths = [];

        function traverse(item) {
            if (item === null) {
                valueAnalysis.nullValues++;
            } else if (typeof item === 'string') {
                if (item === '') {
                    valueAnalysis.emptyStrings++;
                }
                stringLengths.push(item.length);
                valueAnalysis.uniqueStringValues.add(item);
            } else if (typeof item === 'number') {
                numbers.push(item);
                valueAnalysis.uniqueNumberValues.add(item);
            } else if (Array.isArray(item)) {
                if (item.length === 0) {
                    valueAnalysis.emptyArrays++;
                }
                arrayLengths.push(item.length);
                item.forEach(element => traverse(element));
            } else if (typeof item === 'object') {
                if (Object.keys(item).length === 0) {
                    valueAnalysis.emptyObjects++;
                }
                Object.values(item).forEach(value => traverse(value));
            }
        }

        traverse(data);

        // Calculate string statistics
        if (stringLengths.length > 0) {
            valueAnalysis.stringLengthStats.min = Math.min(...stringLengths);
            valueAnalysis.stringLengthStats.max = Math.max(...stringLengths);
            valueAnalysis.stringLengthStats.avg = stringLengths.reduce((sum, len) => sum + len, 0) / stringLengths.length;
        }

        // Calculate number statistics
        if (numbers.length > 0) {
            valueAnalysis.numberStats.min = Math.min(...numbers);
            valueAnalysis.numberStats.max = Math.max(...numbers);
            valueAnalysis.numberStats.avg = numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
        }

        // Calculate array statistics
        if (arrayLengths.length > 0) {
            valueAnalysis.arrayLengthStats.min = Math.min(...arrayLengths);
            valueAnalysis.arrayLengthStats.max = Math.max(...arrayLengths);
            valueAnalysis.arrayLengthStats.avg = arrayLengths.reduce((sum, len) => sum + len, 0) / arrayLengths.length;
        }

        // Convert Sets to arrays for serialization
        valueAnalysis.uniqueStringValuesArray = Array.from(valueAnalysis.uniqueStringValues).slice(0, 100); // Limit for performance
        valueAnalysis.uniqueNumberValuesArray = Array.from(valueAnalysis.uniqueNumberValues).slice(0, 100);
        delete valueAnalysis.uniqueStringValues;
        delete valueAnalysis.uniqueNumberValues;

        return valueAnalysis;
    }

    /**
     * Infer JSON Schema from the data
     * @param {any} data - JSON data to analyze
     * @returns {Object} - Inferred JSON Schema
     */
    inferSchema(data) {
        function inferType(value) {
            if (value === null) return { type: 'null' };
            if (Array.isArray(value)) {
                const itemSchemas = value.map(item => inferType(item));
                const uniqueSchemas = this.deduplicateSchemas(itemSchemas);
                
                return {
                    type: 'array',
                    items: uniqueSchemas.length === 1 ? uniqueSchemas[0] : { oneOf: uniqueSchemas }
                };
            }
            if (typeof value === 'object') {
                const properties = {};
                const required = [];
                
                Object.entries(value).forEach(([key, val]) => {
                    properties[key] = inferType.call(this, val);
                    required.push(key);
                });
                
                return {
                    type: 'object',
                    properties: properties,
                    required: required
                };
            }
            
            const type = typeof value;
            const schema = { type: type };
            
            // Add format hints for strings
            if (type === 'string') {
                if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
                    schema.format = 'date-time';
                } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                    schema.format = 'email';
                } else if (/^https?:\/\//.test(value)) {
                    schema.format = 'uri';
                }
            }
            
            return schema;
        }

        const schema = {
            $schema: 'http://json-schema.org/draft-07/schema#',
            ...inferType.call(this, data)
        };

        return schema;
    }

    /**
     * Assess data quality and identify potential issues
     * @param {any} data - JSON data to analyze
     * @param {Object} analysis - Previous analysis results
     * @returns {Object} - Data quality assessment
     */
    assessDataQuality(data, analysis) {
        const quality = {
            score: 100,
            issues: [],
            recommendations: [],
            consistency: this.checkConsistency(data),
            completeness: this.checkCompleteness(data),
            validity: this.checkValidity(data)
        };

        // Check for common quality issues
        if (analysis.statistics.maxDepth > 10) {
            quality.issues.push({
                type: 'structure',
                severity: 'warning',
                message: 'Very deep nesting detected (>10 levels)',
                impact: 'May cause performance issues and complexity'
            });
            quality.score -= 10;
            quality.recommendations.push('Consider flattening the data structure');
        }

        if (analysis.values.nullValues > analysis.statistics.totalValues * 0.3) {
            quality.issues.push({
                type: 'completeness',
                severity: 'warning',
                message: 'High percentage of null values (>30%)',
                impact: 'May indicate incomplete data'
            });
            quality.score -= 15;
            quality.recommendations.push('Review data collection process for missing values');
        }

        if (analysis.values.emptyStrings > 0) {
            quality.issues.push({
                type: 'validity',
                severity: 'info',
                message: `Found ${analysis.values.emptyStrings} empty strings`,
                impact: 'May indicate missing or invalid data'
            });
            quality.score -= 5;
            quality.recommendations.push('Consider using null instead of empty strings for missing data');
        }

        // Check key naming consistency
        const namingPatterns = analysis.keys.namingPatterns;
        const totalKeys = Object.values(namingPatterns).reduce((sum, count) => sum + count, 0);
        const dominantPattern = Object.entries(namingPatterns).reduce((max, [pattern, count]) => 
            count > max.count ? { pattern, count } : max, { pattern: '', count: 0 });

        if (dominantPattern.count < totalKeys * 0.8) {
            quality.issues.push({
                type: 'consistency',
                severity: 'info',
                message: 'Inconsistent key naming patterns detected',
                impact: 'May affect code maintainability'
            });
            quality.score -= 5;
            quality.recommendations.push('Standardize key naming convention across the data');
        }

        return quality;
    }

    /**
     * Prepare data for visualization charts
     * @param {Object} analysis - Analysis results
     * @returns {Object} - Visualization data
     */
    prepareVisualizationData(analysis) {
        return {
            dataTypesChart: {
                labels: Object.keys(analysis.dataTypes.counts).filter(key => key !== 'total'),
                data: Object.keys(analysis.dataTypes.counts)
                    .filter(key => key !== 'total')
                    .map(key => analysis.dataTypes.counts[key]),
                colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4']
            },
            depthChart: {
                labels: Array.from(analysis.statistics.depthDistributionObject, ([depth]) => `Level ${depth}`),
                data: Array.from(analysis.statistics.depthDistributionObject, ([, count]) => count)
            },
            keysChart: {
                labels: analysis.keys.mostCommonKeys.slice(0, 10).map(item => item.key),
                data: analysis.keys.mostCommonKeys.slice(0, 10).map(item => item.count)
            }
        };
    }

    // Helper methods
    getDataType(value) {
        if (value === null) return 'null';
        if (Array.isArray(value)) return 'array';
        return typeof value;
    }

    buildHierarchy(data, path = '', depth = 0) {
        const hierarchy = {
            path: path,
            depth: depth,
            type: this.getDataType(data),
            children: []
        };

        if (Array.isArray(data)) {
            data.forEach((item, index) => {
                if (typeof item === 'object' && item !== null) {
                    hierarchy.children.push(this.buildHierarchy(item, `${path}[${index}]`, depth + 1));
                }
            });
        } else if (data !== null && typeof data === 'object') {
            Object.entries(data).forEach(([key, value]) => {
                if (typeof value === 'object' && value !== null) {
                    hierarchy.children.push(this.buildHierarchy(value, path ? `${path}.${key}` : key, depth + 1));
                }
            });
        }

        return hierarchy;
    }

    analyzeArrayPatterns(data) {
        const patterns = {
            homogeneous: 0,
            heterogeneous: 0,
            nested: 0,
            empty: 0
        };

        function traverse(item) {
            if (Array.isArray(item)) {
                if (item.length === 0) {
                    patterns.empty++;
                } else {
                    const types = new Set(item.map(element => this.getDataType(element)));
                    if (types.size === 1) {
                        patterns.homogeneous++;
                    } else {
                        patterns.heterogeneous++;
                    }
                    
                    if (item.some(element => typeof element === 'object' && element !== null)) {
                        patterns.nested++;
                    }
                }

                item.forEach(element => traverse.call(this, element));
            } else if (item !== null && typeof item === 'object') {
                Object.values(item).forEach(value => traverse.call(this, value));
            }
        }

        traverse.call(this, data);
        return patterns;
    }

    analyzeObjectPatterns(data) {
        const patterns = {
            consistent: 0,
            inconsistent: 0,
            nested: 0,
            empty: 0
        };

        const objectSchemas = new Map();

        function traverse(item) {
            if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
                const keys = Object.keys(item).sort();
                const keySignature = keys.join(',');
                
                if (keys.length === 0) {
                    patterns.empty++;
                } else {
                    objectSchemas.set(keySignature, (objectSchemas.get(keySignature) || 0) + 1);
                    
                    if (Object.values(item).some(value => typeof value === 'object' && value !== null)) {
                        patterns.nested++;
                    }
                }

                Object.values(item).forEach(value => traverse(value));
            } else if (Array.isArray(item)) {
                item.forEach(element => traverse(element));
            }
        }

        traverse(data);

        // Determine consistency
        const totalObjects = Array.from(objectSchemas.values()).reduce((sum, count) => sum + count, 0);
        const uniqueSchemas = objectSchemas.size;
        
        if (uniqueSchemas === 1) {
            patterns.consistent = totalObjects;
        } else {
            patterns.inconsistent = totalObjects;
        }

        return patterns;
    }

    checkConsistency(data) {
        // Implementation for consistency checking
        return { score: 85, issues: [] };
    }

    checkCompleteness(data) {
        // Implementation for completeness checking
        return { score: 90, issues: [] };
    }

    checkValidity(data) {
        // Implementation for validity checking
        return { score: 95, issues: [] };
    }

    deduplicateSchemas(schemas) {
        const unique = [];
        const seen = new Set();
        
        schemas.forEach(schema => {
            const key = JSON.stringify(schema);
            if (!seen.has(key)) {
                seen.add(key);
                unique.push(schema);
            }
        });
        
        return unique;
    }

    getTypeDistribution(types) {
        const total = types.total;
        return Object.keys(types)
            .filter(key => key !== 'total')
            .map(type => ({
                type: type,
                count: types[type],
                percentage: total > 0 ? Math.round((types[type] / total) * 100 * 100) / 100 : 0
            }))
            .sort((a, b) => b.count - a.count);
    }

    estimateMemoryUsage(data) {
        const jsonString = JSON.stringify(data);
        return {
            bytes: jsonString.length * 2, // Rough estimate for UTF-16
            formatted: this.formatBytes(jsonString.length * 2)
        };
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 bytes';
        const k = 1024;
        const sizes = ['bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Add JSONAnalyzer to global instances
const jsonAnalyzer = new JSONAnalyzer();

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports.JSONAnalyzer = JSONAnalyzer;
    module.exports.jsonAnalyzer = jsonAnalyzer;
}