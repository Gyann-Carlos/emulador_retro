// Aguarda DOM carregar
document.addEventListener('DOMContentLoaded', () => {
    const uploadArea = document.getElementById('uploadArea');
    const romInput = document.getElementById('romInput');
    const gameInfo = document.getElementById('gameInfo');
    const romNameSpan = document.getElementById('romName');
    const startGameBtn = document.getElementById('startGameBtn');
    const emulatorContainer = document.getElementById('emulatorContainer');
    const resetBtn = document.getElementById('resetBtn');
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    const loadAnotherBtn = document.getElementById('loadAnotherBtn');

    let currentRomBlob = null;
    let currentRomFileName = '';
    let emulatorInstance = null;

    // Área de upload
    uploadArea.addEventListener('click', () => romInput.click());
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.background = 'rgba(255,170,68,0.3)';
    });
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.background = 'rgba(255,255,255,0.1)';
    });
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.background = 'rgba(255,255,255,0.1)';
        const file = e.dataTransfer.files[0];
        if(file && (file.name.endsWith('.sfc') || file.name.endsWith('.smc') || file.name.endsWith('.zip'))) {
            handleRomFile(file);
        } else {
            alert('Formato inválido! Use .sfc, .smc ou .zip');
        }
    });

    romInput.addEventListener('change', (e) => {
        if(e.target.files.length > 0) {
            handleRomFile(e.target.files[0]);
        }
    });

    function handleRomFile(file) {
        currentRomFileName = file.name;
        romNameSpan.innerText = currentRomFileName;
        gameInfo.style.display = 'block';
        
        // Armazena o blob da ROM
        currentRomBlob = URL.createObjectURL(file);
        
        // Se já houver emulador rodando, destroi antes
        if(emulatorInstance) {
            destroyEmulator();
        }
    }

    startGameBtn.addEventListener('click', () => {
        if(currentRomBlob) {
            startEmulator(currentRomBlob, currentRomFileName);
            gameInfo.style.display = 'none';
            emulatorContainer.style.display = 'block';
        } else {
            alert('Selecione uma ROM primeiro!');
        }
    });

    function startEmulator(romUrl, romName) {
        const canvas = document.getElementById('canvas');
        
        // Opções do emulador (SNES)
        const options = {
            gameUrl: romUrl,
            biosUrl: null, // SNES não precisa de BIOS
            system: "snes",
            dataPath: "data",
            canvas: canvas,
            onRunning: function() {
                console.log("Emulador rodando:", romName);
            },
            onStopped: function() {
                console.log("Emulador parado");
            }
        };

        try {
            // Usando EmulatorJS
            emulatorInstance = new Emulator(options);
            emulatorInstance.start();
        } catch(err) {
            console.error("Erro ao iniciar emulador:", err);
            alert("Falha ao iniciar emulador. Tente outra ROM.");
        }
    }

    function destroyEmulator() {
        if(emulatorInstance) {
            emulatorInstance.stop();
            emulatorInstance = null;
        }
        // Limpa canvas
        const canvas = document.getElementById('canvas');
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    resetBtn.addEventListener('click', () => {
        if(emulatorInstance) {
            emulatorInstance.reset();
        } else {
            alert("Nenhum jogo rodando");
        }
    });

    fullscreenBtn.addEventListener('click', () => {
        const canvas = document.getElementById('canvas');
        if(canvas.requestFullscreen) {
            canvas.requestFullscreen();
        } else if(canvas.webkitRequestFullscreen) {
            canvas.webkitRequestFullscreen();
        }
    });

    loadAnotherBtn.addEventListener('click', () => {
        destroyEmulator();
        emulatorContainer.style.display = 'none';
        gameInfo.style.display = 'none';
        currentRomBlob = null;
        romInput.value = '';
        alert("Carregue outra ROM clicando na área de upload");
    });
});