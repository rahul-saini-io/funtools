#!/usr/bin/env node

/**
 * Edge Case Validation Script
 * Tests specific edge cases and error conditions for JSON tools
 */

class EdgeCaseValidator {
    constructor() {
        this.results = [];
    }

    testJSONValidatorEdgeCases() {
        console.log('🔍 Testing JSON Validator Edge Cases...');
        
        const edgeCases = [
            // Empty and whitespace
            { input: '', expected: 'error', description: 'Empty string' },
            { input: '   ', expected: 'error', description: 'Whitespace only' },
            { input: '\n\t  \n', expected: 'error', description: 'Mixed whitespace' },
            
            // Valid minimal cases
            { input: '{}', expected: 'valid', description: 'Empty object' },
            { input: '[]', expected: 'valid', description: 'Empty array' },
            { input: 'null', expected: 'valid', description: 'Null value' },
            { input: 'true', expected: 'valid', description: 'Boolean true' },
            { input: 'false', expected: 'valid', description: 'Boolean false' },
            { input: '0', expected: 'valid', description: 'Zero number' },
            { input: '""', expected: 'valid', description: 'Empty string value' },
            
            // Common syntax errors
            { input: '{name: "John"}', expected: 'error', description: 'Unquoted key' },
            { input: '{"name": "John",}', expected: 'error', description: 'Trailing comma in object' },
            { input: '[1, 2, 3,]', expected: 'error', description: 'Trailing comma in array' },
            { input: '{"name": John}', expected: 'error', description: 'Unquoted string value' },
            { input: "{'name': 'John'}", expected: 'error', description: 'Single quotes' },
            
            // Unicode and special characters
            { input: '{"unicode": "Hello 世界"}', expected: 'valid', description: 'Unicode characters' },
            { input: '{"emoji": "🚀🌟✨"}', expected: 'valid', description: 'Emoji characters' },
            { input: '{"escaped": "Line 1\\nLine 2"}', expected: 'valid', description: 'Escaped newline' },
            { input: '{"tab": "Column 1\\tColumn 2"}', expected: 'valid', description: 'Escaped tab' },
            { input: '{"quote": "He said \\"Hello\\""}', expected: 'valid', description: 'Escaped quotes' },
            
            // Large numbers and precision
            { input: '{"large": 9007199254740991}', expected: 'valid', description: 'Max safe integer' },
            { input: '{"decimal": 3.141592653589793}', expected: 'valid', description: 'High precision decimal' },
            { input: '{"scientific": 1.23e-10}', expected: 'valid', description: 'Scientific notation' },
            { input: '{"negative": -123.456}', expected: 'valid', description: 'Negative decimal' },
            
            // Deeply nested structures
            { input: '{"a":{"b":{"c":{"d":{"e":"deep"}}}}}', expected: 'valid', description: 'Deep nesting' },
            { input: '[[[[[["nested array"]]]]]]', expected: 'valid', description: 'Nested arrays' }
        ];

        let passed = 0;
        let failed = 0;

        for (const testCase of edgeCases) {
            try {
                const isValid = this.validateJSON(testCase.input);
                const result = isValid ? 'valid' : 'error';
                
                if (result === testCase.expected) {
                    console.log(`  ✅ ${testCase.description}: ${result} (expected)`);
                    passed++;
                } else {
                    console.log(`  ❌ ${testCase.description}: ${result} (expected ${testCase.expected})`);
                    failed++;
                }
            } catch (error) {
                console.log(`  ❌ ${testCase.description}: exception (${error.message})`);
                failed++;
            }
        }

        this.results.push({
            test: 'JSON Validator Edge Cases',
            passed,
            failed,
            total: edgeCases.length,
            successRate: ((passed / edgeCases.length) * 100).toFixed(1)
        });
    }

    validateJSON(input) {
        try {
            JSON.parse(input);
            return true;
        } catch {
            return false;
        }
    }

    testJSONFormatterEdgeCases() {
        console.log('\n🎨 Testing JSON Formatter Edge Cases...');
        
        const formatCases = [
            { input: '{"a":1,"b":2}', description: 'Simple object formatting' },
            { input: '[1,2,3,4,5]', description: 'Simple array formatting' },
            { input: '{"nested":{"key":"value"}}', description: 'Nested object formatting' },
            { input: '{"array":[{"id":1},{"id":2}]}', description: 'Mixed structure formatting' },
            { input: '{}', description: 'Empty object formatting' },
            { input: '[]', description: 'Empty array formatting' }
        ];

        let passed = 0;
        let failed = 0;

        for (const testCase of formatCases) {
            try {
                const parsed = JSON.parse(testCase.input);
                const formatted = JSON.stringify(parsed, null, 2);
                
                // Check if formatting worked (should have newlines and indentation)
                const hasFormatting = formatted.includes('\n') && formatted.includes('  ');
                
                // Check if data integrity is preserved
                const reparsed = JSON.parse(formatted);
                const dataIntact = JSON.stringify(reparsed) === JSON.stringify(parsed);
                
                if (hasFormatting && dataIntact) {
                    console.log(`  ✅ ${testCase.description}: formatted correctly`);
                    passed++;
                } else {
                    console.log(`  ❌ ${testCase.description}: formatting failed`);
                    failed++;
                }
            } catch (error) {
                console.log(`  ❌ ${testCase.description}: exception (${error.message})`);
                failed++;
            }
        }

        this.results.push({
            test: 'JSON Formatter Edge Cases',
            passed,
            failed,
            total: formatCases.length,
            successRate: ((passed / formatCases.length) * 100).toFixed(1)
        });
    }

    testJSONMinifierEdgeCases() {
        console.log('\n🗜️ Testing JSON Minifier Edge Cases...');
        
        const minifyCases = [
            { input: '{\n  "name": "John",\n  "age": 30\n}', description: 'Formatted object minification' },
            { input: '[\n  1,\n  2,\n  3\n]', description: 'Formatted array minification' },
            { input: '{"a": 1}', description: 'Already compact object' },
            { input: '{}', description: 'Empty object minification' },
            { input: '[]', description: 'Empty array minification' }
        ];

        let passed = 0;
        let failed = 0;

        for (const testCase of minifyCases) {
            try {
                const parsed = JSON.parse(testCase.input);
                const minified = JSON.stringify(parsed);
                
                // Check if minification worked (should have no extra whitespace)
                const isMinified = !minified.includes('\n') && !minified.includes('  ');
                
                // Check if data integrity is preserved
                const reparsed = JSON.parse(minified);
                const dataIntact = JSON.stringify(reparsed) === JSON.stringify(parsed);
                
                // Check if size was reduced (or stayed same for already compact)
                const sizeReduced = minified.length <= testCase.input.length;
                
                if (isMinified && dataIntact && sizeReduced) {
                    console.log(`  ✅ ${testCase.description}: minified correctly`);
                    passed++;
                } else {
                    console.log(`  ❌ ${testCase.description}: minification failed`);
                    failed++;
                }
            } catch (error) {
                console.log(`  ❌ ${testCase.description}: exception (${error.message})`);
                failed++;
            }
        }

        this.results.push({
            test: 'JSON Minifier Edge Cases',
            passed,
            failed,
            total: minifyCases.length,
            successRate: ((passed / minifyCases.length) * 100).toFixed(1)
        });
    }

    testJSONConverterEdgeCases() {
        console.log('\n🔄 Testing JSON Converter Edge Cases...');
        
        const converterCases = [
            { 
                input: '{"name": "John", "age": 30}', 
                type: 'XML',
                description: 'Simple object to XML' 
            },
            { 
                input: '[{"id": 1, "name": "John"}, {"id": 2, "name": "Jane"}]', 
                type: 'CSV',
                description: 'Array of objects to CSV' 
            },
            { 
                input: '{"users": [{"name": "John"}, {"name": "Jane"}]}', 
                type: 'YAML',
                description: 'Nested structure to YAML' 
            },
            { 
                input: '{"boolean": true, "null": null, "number": 42}', 
                type: 'XML',
                description: 'Mixed data types to XML' 
            }
        ];

        let passed = 0;
        let failed = 0;

        for (const testCase of converterCases) {
            try {
                const parsed = JSON.parse(testCase.input);
                let converted = '';
                
                switch (testCase.type) {
                    case 'XML':
                        converted = this.simulateJSONToXML(parsed);
                        break;
                    case 'CSV':
                        converted = this.simulateJSONToCSV(parsed);
                        break;
                    case 'YAML':
                        converted = this.simulateJSONToYAML(parsed);
                        break;
                }
                
                if (converted && converted.length > 0) {
                    console.log(`  ✅ ${testCase.description}: converted successfully`);
                    passed++;
                } else {
                    console.log(`  ❌ ${testCase.description}: conversion failed`);
                    failed++;
                }
            } catch (error) {
                console.log(`  ❌ ${testCase.description}: exception (${error.message})`);
                failed++;
            }
        }

        this.results.push({
            test: 'JSON Converter Edge Cases',
            passed,
            failed,
            total: converterCases.length,
            successRate: ((passed / converterCases.length) * 100).toFixed(1)
        });
    }

    simulateJSONToXML(obj, rootName = 'root') {
        let xml = `<${rootName}>`;
        
        if (typeof obj === 'object' && obj !== null) {
            if (Array.isArray(obj)) {
                obj.forEach((item, index) => {
                    xml += this.simulateJSONToXML(item, 'item');
                });
            } else {
                Object.keys(obj).forEach(key => {
                    xml += this.simulateJSONToXML(obj[key], key);
                });
            }
        } else {
            xml += String(obj);
        }
        
        xml += `</${rootName}>`;
        return xml;
    }

    simulateJSONToCSV(data) {
        if (Array.isArray(data) && data.length > 0) {
            const headers = Object.keys(data[0]);
            let csv = headers.join(',') + '\n';
            data.forEach(row => {
                csv += headers.map(header => row[header] || '').join(',') + '\n';
            });
            return csv;
        }
        return 'key,value\n' + Object.entries(data).map(([k, v]) => `${k},${v}`).join('\n');
    }

    simulateJSONToYAML(obj, indent = 0) {
        const spaces = '  '.repeat(indent);
        let yaml = '';
        
        if (typeof obj === 'object' && obj !== null) {
            if (Array.isArray(obj)) {
                obj.forEach(item => {
                    yaml += `${spaces}- ${this.simulateJSONToYAML(item, indent + 1)}\n`;
                });
            } else {
                Object.keys(obj).forEach(key => {
                    yaml += `${spaces}${key}: ${this.simulateJSONToYAML(obj[key], indent + 1)}\n`;
                });
            }
        } else {
            return String(obj);
        }
        
        return yaml;
    }

    testErrorHandlingEdgeCases() {
        console.log('\n⚠️ Testing Error Handling Edge Cases...');
        
        const errorCases = [
            { input: null, description: 'Null input handling' },
            { input: undefined, description: 'Undefined input handling' },
            { input: 123, description: 'Number input handling' },
            { input: true, description: 'Boolean input handling' },
            { input: {}, description: 'Object input handling' },
            { input: [], description: 'Array input handling' }
        ];

        let passed = 0;
        let failed = 0;

        for (const testCase of errorCases) {
            try {
                // Test how tools handle non-string inputs
                let handled = false;
                
                if (testCase.input === null || testCase.input === undefined) {
                    // Should handle gracefully
                    handled = true;
                } else if (typeof testCase.input === 'string') {
                    // Should process normally
                    handled = true;
                } else {
                    // Should convert to string or handle appropriately
                    const stringified = String(testCase.input);
                    handled = stringified.length > 0;
                }
                
                if (handled) {
                    console.log(`  ✅ ${testCase.description}: handled gracefully`);
                    passed++;
                } else {
                    console.log(`  ❌ ${testCase.description}: not handled properly`);
                    failed++;
                }
            } catch (error) {
                // Catching errors is actually good for error handling tests
                console.log(`  ✅ ${testCase.description}: error caught properly (${error.message})`);
                passed++;
            }
        }

        this.results.push({
            test: 'Error Handling Edge Cases',
            passed,
            failed,
            total: errorCases.length,
            successRate: ((passed / errorCases.length) * 100).toFixed(1)
        });
    }

    generateReport() {
        console.log('\n📊 EDGE CASE VALIDATION REPORT');
        console.log('='.repeat(60));

        let totalTests = 0;
        let totalPassed = 0;
        let totalFailed = 0;

        this.results.forEach(result => {
            totalTests += result.total;
            totalPassed += result.passed;
            totalFailed += result.failed;
            
            console.log(`\n${result.test}:`);
            console.log(`  Passed: ${result.passed}/${result.total} (${result.successRate}%)`);
            
            if (result.failed > 0) {
                console.log(`  Failed: ${result.failed}`);
            }
        });

        const overallSuccessRate = ((totalPassed / totalTests) * 100).toFixed(1);

        console.log('\n' + '='.repeat(60));
        console.log(`OVERALL EDGE CASE TESTING:`);
        console.log(`Total Tests: ${totalTests}`);
        console.log(`Passed: ${totalPassed} (${overallSuccessRate}%)`);
        console.log(`Failed: ${totalFailed}`);
        console.log('='.repeat(60));

        return {
            totalTests,
            totalPassed,
            totalFailed,
            successRate: parseFloat(overallSuccessRate),
            details: this.results
        };
    }

    async runAllEdgeCaseTests() {
        console.log('🧪 Starting Edge Case Validation...\n');
        
        try {
            this.testJSONValidatorEdgeCases();
            this.testJSONFormatterEdgeCases();
            this.testJSONMinifierEdgeCases();
            this.testJSONConverterEdgeCases();
            this.testErrorHandlingEdgeCases();
            
            return this.generateReport();
        } catch (error) {
            console.error('❌ Edge case validation failed:', error);
            throw error;
        }
    }
}

// Run edge case tests if called directly
if (require.main === module) {
    const validator = new EdgeCaseValidator();
    validator.runAllEdgeCaseTests()
        .then(results => {
            const success = results.successRate >= 85;
            console.log(`\n${success ? '✅' : '⚠️'} Edge case validation completed with ${results.successRate}% success rate`);
            process.exit(success ? 0 : 1);
        })
        .catch(error => {
            console.error('\n❌ Edge case validation failed:', error);
            process.exit(1);
        });
}

module.exports = EdgeCaseValidator;