const char index_html[] PROGMEM = R"rawliteral(
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>LED Controller</title>
    <style>
        :root {
            --bg-color: #121212;
            --card-bg: #1e1e1e;
            --text-color: #e0e0e0;
            --accent-color: #bb86fc;
            --secondary-color: #03dac6;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: var(--bg-color);
            color: var(--text-color);
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            margin: 0;
        }
        .container {
            background-color: var(--card-bg);
            padding: 2rem;
            border-radius: 15px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.5);
            width: 100%;
            max-width: 400px;
            text-align: center;
        }
        h1 {
            margin-bottom: 1.5rem;
            color: var(--accent-color);
        }
        .control-group {
            margin-bottom: 1.5rem;
            text-align: left;
        }
        label {
            display: block;
            margin-bottom: 0.5rem;
            font-weight: bold;
        }
        input[type="color"] {
            width: 100%;
            height: 50px;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            background: none;
        }
        input[type="range"] {
            width: 100%;
            cursor: pointer;
        }
        .btn-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 10px;
        }
        button {
            background-color: #333;
            color: white;
            border: none;
            padding: 10px;
            border-radius: 8px;
            cursor: pointer;
            transition: background-color 0.3s;
            font-size: 1rem;
        }
        button:hover {
            background-color: #444;
        }
        button.active {
            background-color: var(--secondary-color);
            color: black;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>LED Controller</h1>
        
        <div class="control-group">
            <label>Color</label>
            <input type="color" id="colorPicker" value="#ff0000">
        </div>

        <div class="control-group">
            <label>Brightness</label>
            <input type="range" id="brightness" min="0" max="255" value="128">
        </div>

        <div class="control-group">
            <label>Effects</label>
            <div class="btn-grid">
                <button onclick="setEffect(0)">Solid</button>
                <button onclick="setEffect(1)">Rainbow</button>
                <button onclick="setEffect(2)">Chase</button>
                <button onclick="setEffect(3)">Pulse</button>
            </div>
        </div>
    </div>

    <script>
        const colorPicker = document.getElementById('colorPicker');
        const brightnessSlider = document.getElementById('brightness');

        function hexToRgb(hex) {
            var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
            return result ? {
                r: parseInt(result[1], 16),
                g: parseInt(result[2], 16),
                b: parseInt(result[3], 16)
            } : null;
        }

        colorPicker.addEventListener('change', (e) => {
            const rgb = hexToRgb(e.target.value);
            fetch(`/api/color?r=${rgb.r}&g=${rgb.g}&b=${rgb.b}`);
        });

        brightnessSlider.addEventListener('change', (e) => {
            fetch(`/api/brightness?val=${e.target.value}`);
        });

        function setEffect(id) {
            fetch(`/api/effect?id=${id}`);
        }
    </script>
</body>
</html>
)rawliteral";
