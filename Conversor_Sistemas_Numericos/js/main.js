// main.js - Todo el código en un solo archivo
document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    updateHistoryDisplay();
    
    const initialPath = window.location.hash || '#/';
    navigateTo(initialPath);
});

function setupNavigation() {
    document.addEventListener('click', (e) => {
        if (e.target.matches('[data-link]')) {
            e.preventDefault();
            navigateTo(e.target.href);
        }
    });
    
    window.addEventListener('hashchange', () => {
        navigateTo(window.location.hash);
    });
}

function navigateTo(path) {
    const container = document.getElementById('container');
    const resultados = document.getElementById('resultados');
    
    container.innerHTML = '';
    resultados.innerHTML = '';
    
    if (path.includes('operacionesBinarios')) {
        loadBinaryOperations();
    } else {
        loadConverter();
    }
    
    document.querySelectorAll('.links a').forEach(link => {
        link.style.fontWeight = link.href.includes(path) ? 'bold' : 'normal';
    });
}

function loadConverter() {
    const container = document.getElementById('container');
    
    container.innerHTML = `
        <form id="form-entrada">
            <label for="input">Ingresa un número:</label>
            <input type="text" id="input" placeholder="Ej: 255, 1010, FF, 377">
            <select id="sistema">
                <option value="decimal">Decimal</option>
                <option value="binario">Binario</option>
                <option value="octal">Octal</option>
                <option value="hexadecimal">Hexadecimal</option>
            </select>
            <button type="button" id="buttonConvertir" class="disabled">Convertir</button>
        </form>
    `;
    
    setupConverter();
}

function loadBinaryOperations() {
    const container = document.getElementById('container');
    
    container.innerHTML = `
        <div class="resultados-binarios">
            <h3>Operaciones con Números Binarios</h3>
            <div style="display: flex; gap: 10px; margin-bottom: 20px;">
                <input type="text" id="bin1" placeholder="Primer binario (ej: 1010)" style="flex: 1;">
                <input type="text" id="bin2" placeholder="Segundo binario (ej: 1101)" style="flex: 1;">
                <button id="calcularBinarios">Calcular</button>
            </div>
            <div id="resultadosBinarios"></div>
        </div>
    `;
    
    setupBinaryOperations();
}

function setupConverter() {
    const input = document.getElementById('input');
    const sistema = document.getElementById('sistema');
    const button = document.getElementById('buttonConvertir');
    
    if (!input || !sistema || !button) return;
    
    input.addEventListener('input', validateInput);
    sistema.addEventListener('change', validateInput);
    button.addEventListener('click', convertNumber);
    
    function validateInput() {
        const value = input.value.trim();
        const selectedSystem = sistema.value;
        
        if (!value) {
            input.className = 'vacia';
            button.className = 'disabled';
            return;
        }
        
        let isValid = false;
        
        switch(selectedSystem) {
            case 'decimal':
                isValid = /^-?\d+$/.test(value);
                break;
            case 'binario':
                isValid = /^[01]+$/.test(value);
                break;
            case 'octal':
                isValid = /^[0-7]+$/.test(value);
                break;
            case 'hexadecimal':
                isValid = /^[0-9A-Fa-f]+$/.test(value);
                break;
        }
        
        input.className = isValid ? 'correcto' : 'incorrecto';
        button.className = isValid ? 'enabled' : 'disabled';
    }
    
    function convertNumber() {
        const value = input.value.trim().toUpperCase();
        const selectedSystem = sistema.value;
        
        if (button.className.includes('disabled')) return;
        
        let decimalValue;
        
        switch(selectedSystem) {
            case 'decimal':
                decimalValue = parseInt(value, 10);
                break;
            case 'binario':
                decimalValue = parseInt(value, 2);
                break;
            case 'octal':
                decimalValue = parseInt(value, 8);
                break;
            case 'hexadecimal':
                decimalValue = parseInt(value, 16);
                break;
        }
        
        if (isNaN(decimalValue)) {
            Swal.fire('Error', 'Número inválido', 'error');
            return;
        }
        
        const resultados = {
            decimal: decimalValue.toString(10),
            binario: decimalValue.toString(2),
            octal: decimalValue.toString(8),
            hexadecimal: decimalValue.toString(16).toUpperCase(),
            complemento2: decimalValue >= 0 ? 
                decimalValue.toString(2).padStart(8, '0') : 
                ((~Math.abs(decimalValue) + 1) & 0xFF).toString(2).padStart(8, '0'),
            bcd: decimalValue.toString().split('').map(digit => 
                parseInt(digit).toString(2).padStart(4, '0')
            ).join(' ')
        };
        
        displayResults(resultados, value, selectedSystem);
        addToHistory(resultados, value, selectedSystem);
    }
}

function setupBinaryOperations() {
    const calcularBtn = document.getElementById('calcularBinarios');
    
    if (!calcularBtn) return;
    
    calcularBtn.addEventListener('click', () => {
        const bin1 = document.getElementById('bin1').value;
        const bin2 = document.getElementById('bin2').value;
        const resultadosBinarios = document.getElementById('resultadosBinarios');
        
        if (!/^[01]+$/.test(bin1) || !/^[01]+$/.test(bin2)) {
            Swal.fire('Error', 'Ingresa números binarios válidos (solo 0 y 1)', 'error');
            return;
        }
        
        const num1 = parseInt(bin1, 2);
        const num2 = parseInt(bin2, 2);
        
        const operaciones = {
            'Suma': (num1 + num2).toString(2),
            'Resta': (num1 - num2).toString(2),
            'Multiplicación': (num1 * num2).toString(2),
            'AND lógico': (num1 & num2).toString(2),
            'OR lógico': (num1 | num2).toString(2),
            'XOR lógico': (num1 ^ num2).toString(2),
            'Despl. izquierda num1': (num1 << 1).toString(2),
            'Despl. derecha num1': (num1 >> 1).toString(2)
        };
        
        resultadosBinarios.innerHTML = `
            <div class="resultados-grid">
                <div class="operaciones-aritmeticas">
                    <h4>Operaciones Aritméticas</h4>
                    <div class="resultado-item">
                        <span class="operacion">Suma:</span>
                        <span class="valor">${operaciones['Suma']}</span>
                    </div>
                    <div class="resultado-item">
                        <span class="operacion">Resta:</span>
                        <span class="valor">${operaciones['Resta']}</span>
                    </div>
                    <div class="resultado-item">
                        <span class="operacion">Multiplicación:</span>
                        <span class="valor">${operaciones['Multiplicación']}</span>
                    </div>
                </div>
                <div class="operaciones-logicas">
                    <h4>Operaciones Lógicas</h4>
                    <div class="resultado-item">
                        <span class="operacion">AND lógico:</span>
                        <span class="valor">${operaciones['AND lógico']}</span>
                    </div>
                    <div class="resultado-item">
                        <span class="operacion">OR lógico:</span>
                        <span class="valor">${operaciones['OR lógico']}</span>
                    </div>
                    <div class="resultado-item">
                        <span class="operacion">XOR lógico:</span>
                        <span class="valor">${operaciones['XOR lógico']}</span>
                    </div>
                </div>
                <div class="operaciones-desplazamiento">
                    <h4>Desplazamientos</h4>
                    <div class="resultado-item">
                        <span class="operacion">Despl. izquierda num1:</span>
                        <span class="valor">${operaciones['Despl. izquierda num1']}</span>
                    </div>
                    <div class="resultado-item">
                        <span class="operacion">Despl. derecha num1:</span>
                        <span class="valor">${operaciones['Despl. derecha num1']}</span>
                    </div>
                </div>
            </div>
            <div class="conversion-decimal">
                <h4>Valores Decimales</h4>
                <p>Binario 1 (${bin1}) = ${num1} decimal</p>
                <p>Binario 2 (${bin2}) = ${num2} decimal</p>
            </div>
        `;
    });
}

function displayResults(resultados, original, sistema) {
    const resultadosDiv = document.getElementById('resultados');
    
    resultadosDiv.innerHTML = `
        <div class="resultados">
            <div class="resultado-item">
                <h3>Decimal</h3>
                <p>${resultados.decimal}</p>
            </div>
            <div class="resultado-item">
                <h3>Binario</h3>
                <p>${resultados.binario}</p>
            </div>
            <div class="resultado-item">
                <h3>Octal</h3>
                <p>${resultados.octal}</p>
            </div>
            <div class="resultado-item">
                <h3>Hexadecimal</h3>
                <p>${resultados.hexadecimal}</p>
            </div>
            <div class="resultado-item">
                <h3>Complemento a 2 (8 bits)</h3>
                <p>${resultados.complemento2}</p>
            </div>
            <div class="resultado-item">
                <h3>BCD (Binary Coded Decimal)</h3>
                <p>${resultados.bcd}</p>
            </div>
        </div>
    `;
}

function addToHistory(resultados, original, sistema) {
    let history = JSON.parse(localStorage.getItem('conversionHistory')) || [];
    
    const historyItem = {
        original,
        sistema,
        resultados,
        timestamp: new Date().toLocaleString()
    };
    
    history.unshift(historyItem);
    history = history.slice(0, 10);
    
    localStorage.setItem('conversionHistory', JSON.stringify(history));
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    const historialDiv = document.getElementById('historial');
    const elimBtn = document.querySelector('.elimHistorial');
    
    if (!historialDiv) return;
    
    const history = JSON.parse(localStorage.getItem('conversionHistory')) || [];
    
    if (history.length === 0) {
        historialDiv.innerHTML = '<p>No hay conversiones recientes</p>';
        if (elimBtn) elimBtn.className = 'elimHistorial disabled';
        return;
    }
    
    if (elimBtn) elimBtn.className = 'elimHistorial enabled';
    
    historialDiv.innerHTML = `
        <div class="historial-container">
            <h2>Historial de Conversiones</h2>
            <table>
                <thead>
                    <tr>
                        <th>Original</th>
                        <th>Sistema</th>
                        <th>Decimal</th>
                        <th>Binario</th>
                        <th>Hora</th>
                    </tr>
                </thead>
                <tbody>
                    ${history.map(item => `
                        <tr>
                            <td>${item.original}</td>
                            <td>${item.sistema}</td>
                            <td>${item.resultados.decimal}</td>
                            <td>${item.resultados.binario}</td>
                            <td>${item.timestamp}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    if (elimBtn) {
        elimBtn.onclick = () => {
            Swal.fire({
                title: '¿Eliminar historial?',
                text: "Esta acción no se puede deshacer",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Sí, eliminar',
                cancelButtonText: 'Cancelar'
            }).then((result) => {
                if (result.isConfirmed) {
                    localStorage.removeItem('conversionHistory');
                    updateHistoryDisplay();
                    Swal.fire('Eliminado', 'El historial ha sido eliminado', 'success');
                }
            });
        };
    }
}