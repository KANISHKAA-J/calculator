class Calculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
        this.error = false;
    }

    delete() {
        if (this.error) return;
        if (this.currentOperand === '0' || this.currentOperand.length === 1) {
            this.currentOperand = '0';
            return;
        }
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
    }

    appendNumber(number) {
        if (this.error) return;
        if (this.shouldResetScreen) {
            this.currentOperand = '';
            this.shouldResetScreen = false;
        }
        
        // Prevent multiple decimals
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        // Prevent leading zeros unless it's a decimal
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
            return;
        }

        // Limit the number of digits to prevent overflow
        if (this.currentOperand.replace('.', '').length >= 15) return;

        this.currentOperand = this.currentOperand.toString() + number.toString();
    }

    chooseOperation(operation) {
        if (this.error) return;
        if (this.currentOperand === '' && this.previousOperand === '') return;
        
        // If we want to change the operation while keeping the previous operand
        if (this.currentOperand === '' && this.previousOperand !== '') {
            this.operation = operation;
            return;
        }

        if (this.previousOperand !== '') {
            this.compute();
        }

        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
            case '*':
                computation = prev * current;
                break;
            case '÷':
            case '/':
                if (current === 0) {
                    this.currentOperand = "Error: Div by 0";
                    this.previousOperand = '';
                    this.operation = undefined;
                    this.error = true;
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }

        // Handle floating point precision issues
        computation = Math.round(computation * 10000000000) / 10000000000;
        
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
    }

    getDisplayNumber(number) {
        if (number === "Error: Div by 0") return number;
        if (number === '' || number === '-') return number;

        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', {
                maximumFractionDigits: 0
            });
        }

        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        if (this.error) {
            this.currentOperandElement.innerText = this.currentOperand;
            this.previousOperandElement.innerText = '';
            return;
        }

        this.currentOperandElement.innerText = this.getDisplayNumber(this.currentOperand);
        
        if (this.operation != null) {
            this.previousOperandElement.innerText = 
                `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandElement.innerText = '';
        }
    }
}

// Select elements
const previousOperandElement = document.getElementById('previous-operand');
const currentOperandElement = document.getElementById('current-operand');
const buttons = document.querySelectorAll('.btn');

// Initialize calculator
const calculator = new Calculator(previousOperandElement, currentOperandElement);

// Event Listeners for clicks
buttons.forEach(button => {
    button.addEventListener('click', () => {
        const action = button.dataset.action;
        const value = button.dataset.value;

        // Reset error state on any button press if in error state, except for C which handles itself
        if (calculator.error && action !== 'clear') {
            calculator.clear();
            calculator.updateDisplay();
        }

        switch (action) {
            case 'number':
                calculator.appendNumber(value);
                break;
            case 'decimal':
                calculator.appendNumber('.');
                break;
            case 'operator':
                calculator.chooseOperation(value);
                break;
            case 'calculate':
                calculator.compute();
                break;
            case 'clear':
                calculator.clear();
                break;
            case 'delete':
                calculator.delete();
                break;
        }
        
        calculator.updateDisplay();
        
        // Remove focus from button to prevent spacebar triggering it again
        button.blur();
    });
});

// Keyboard support
const keyboardMap = {
    '0': { action: 'number', value: '0' },
    '1': { action: 'number', value: '1' },
    '2': { action: 'number', value: '2' },
    '3': { action: 'number', value: '3' },
    '4': { action: 'number', value: '4' },
    '5': { action: 'number', value: '5' },
    '6': { action: 'number', value: '6' },
    '7': { action: 'number', value: '7' },
    '8': { action: 'number', value: '8' },
    '9': { action: 'number', value: '9' },
    '.': { action: 'decimal', value: '.' },
    ',': { action: 'decimal', value: '.' },
    '+': { action: 'operator', value: '+' },
    '-': { action: 'operator', value: '-' },
    '*': { action: 'operator', value: '×' },
    '/': { action: 'operator', value: '÷' },
    'Enter': { action: 'calculate', value: '=' },
    '=': { action: 'calculate', value: '=' },
    'Backspace': { action: 'delete', value: '⌫' },
    'Escape': { action: 'clear', value: 'C' },
    'Delete': { action: 'clear', value: 'C' },
};

document.addEventListener('keydown', (e) => {
    // Prevent default behavior for some keys to avoid page scrolling etc.
    if (['Enter', 'Backspace', 'Escape', ' '].includes(e.key)) {
        if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
             // Let spacebar work for accessibility but prevent double clicks if button is focused
             return;
        }
        if (e.key !== ' ') e.preventDefault();
    }

    const keyData = keyboardMap[e.key];
    
    if (keyData) {
        // Find the corresponding button to trigger animation
        let targetButton;
        if (keyData.action === 'operator') {
            targetButton = document.querySelector(`[data-value="${keyData.value}"]`);
        } else if (keyData.action === 'number' || keyData.action === 'decimal') {
             targetButton = document.querySelector(`[data-value="${keyData.value}"]`);
        } else {
             targetButton = document.querySelector(`[data-action="${keyData.action}"]`);
        }

        if (targetButton) {
            // Trigger animation class
            targetButton.classList.add('active');
            setTimeout(() => targetButton.classList.remove('active'), 100);
        }

        // Reset error state
        if (calculator.error && keyData.action !== 'clear') {
            calculator.clear();
            calculator.updateDisplay();
        }

        // Perform calculation
        switch (keyData.action) {
            case 'number':
                calculator.appendNumber(keyData.value);
                break;
            case 'decimal':
                calculator.appendNumber('.');
                break;
            case 'operator':
                calculator.chooseOperation(keyData.value);
                break;
            case 'calculate':
                calculator.compute();
                break;
            case 'clear':
                calculator.clear();
                break;
            case 'delete':
                calculator.delete();
                break;
        }
        
        calculator.updateDisplay();
    }
});

// Background Animation Logic
const backgroundContainer = document.getElementById('background-elements');
if (!backgroundContainer) {
    const bg = document.createElement('div');
    bg.className = 'background-elements';
    bg.id = 'background-elements';
    document.body.prepend(bg);
}

const symbols = ['+', '-', '×', '÷', '=', '%', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

function createFloatingElement() {
    const bg = document.getElementById('background-elements');
    const el = document.createElement('div');
    el.className = 'floating-item';
    el.innerText = symbols[Math.floor(Math.random() * symbols.length)];
    
    // Randomize properties
    const leftPos = Math.random() * 100; // 0 to 100vw
    const size = Math.random() * 2 + 1; // 1rem to 3rem
    const duration = Math.random() * 15 + 10; // 10s to 25s
    const delay = Math.random() * 5; // 0s to 5s
    
    el.style.left = `${leftPos}vw`;
    el.style.fontSize = `${size}rem`;
    el.style.animationDuration = `${duration}s`;
    el.style.animationDelay = `${delay}s`;
    
    // Randomize opacity a bit
    el.style.opacity = Math.random() * 0.5 + 0.1;

    bg.appendChild(el);

    // Remove element after animation completes to avoid DOM memory leak
    setTimeout(() => {
        el.remove();
    }, (duration + delay) * 1000);
}

// Generate an initial batch
for(let i=0; i<20; i++) {
    createFloatingElement();
}

// Continuously generate
setInterval(createFloatingElement, 1500);

