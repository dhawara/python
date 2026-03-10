// Global state
let expression = '';
let lastResult = null;

const display = document.getElementById('display');
const expressionLabel = document.getElementById('expressionLabel');
const errorPanel = document.getElementById('errorPanel');

/**
 * Append a number to the expression
 */
function appendNumber(num) {
    clearError();
    expression += num;
    updateDisplay();
}

/**
 * Append an operator to the expression
 */
function appendOperator(op) {
    clearError();
    if (expression === '') return; // Don't start with an operator
    expression += op;
    updateDisplay();
}

/**
 * Append a function call to the expression
 */
function appendFunction(func) {
    clearError();
    expression += func;
    updateDisplay();
}

/**
 * Append a constant to the expression
 */
function appendConstant(constant) {
    clearError();
    expression += constant;
    updateDisplay();
}

/**
 * Delete the last character from expression
 */
function deleteLast() {
    clearError();
    expression = expression.slice(0, -1);
    updateDisplay();
}

/**
 * Clear the entire expression
 */
function clearDisplay() {
    clearError();
    expression = '';
    lastResult = null;
    updateDisplay();
}

/**
 * Update the display with current expression
 */
function updateDisplay() {
    display.value = expression || '0';
    if (lastResult !== null) {
        expressionLabel.textContent = `Result: ${lastResult}`;
    } else {
        expressionLabel.textContent = '';
    }
}

/**
 * Calculate the expression by calling the API
 */
async function calculate() {
    if (!expression.trim()) {
        showError('Please enter an expression');
        return;
    }

    clearError();
    display.value = 'Calculating...';

    try {
        const response = await fetch('/api/calc', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ expression: expression }),
        });

        const data = await response.json();

        if (!response.ok) {
            showError(data.detail || 'Calculation error');
            expression = '';
            updateDisplay();
            return;
        }

        // Success
        lastResult = data.result;
        expression = '';
        display.value = formatResult(data.result);
        expressionLabel.textContent = `= ${data.expression}`;
    } catch (error) {
        showError('Network error. Unable to reach API.');
        console.error('Fetch error:', error);
        expression = '';
        updateDisplay();
    }
}

/**
 * Format the result for display
 */
function formatResult(result) {
    // Handle very large or very small numbers
    if (typeof result === 'number') {
        if (Math.abs(result) > 1e10 || (Math.abs(result) < 1e-6 && result !== 0)) {
            return result.toExponential(8);
        }
        // Round to 10 decimal places to avoid floating point errors
        return Math.round(result * 1e10) / 1e10;
    }
    return result;
}

/**
 * Show an error message
 */
function showError(message) {
    errorPanel.textContent = message;
    errorPanel.classList.add('show');
}

/**
 * Clear the error message
 */
function clearError() {
    errorPanel.textContent = '';
    errorPanel.classList.remove('show');
}

/**
 * Handle keyboard input
 */
document.addEventListener('keydown', function (event) {
    clearError();

    const key = event.key;

    // Number keys
    if (key >= '0' && key <= '9') {
        appendNumber(key);
        event.preventDefault();
    }
    // Operators
    else if (key === '+' || key === '-' || key === '*' || key === '/') {
        appendOperator(key);
        event.preventDefault();
    }
    // Decimal point
    else if (key === '.') {
        appendNumber('.');
        event.preventDefault();
    }
    // Power
    else if (key === '^' || key === '**') {
        appendOperator('**');
        event.preventDefault();
    }
    // Modulo
    else if (key === '%') {
        appendOperator('%');
        event.preventDefault();
    }
    // Enter or =
    else if (key === 'Enter' || key === '=') {
        calculate();
        event.preventDefault();
    }
    // Backspace
    else if (key === 'Backspace') {
        deleteLast();
        event.preventDefault();
    }
    // Escape or C
    else if (key === 'Escape' || key.toLowerCase() === 'c') {
        clearDisplay();
        event.preventDefault();
    }
});

// Initialize display
updateDisplay();
