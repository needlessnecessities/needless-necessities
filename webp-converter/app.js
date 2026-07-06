const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const resultZone = document.getElementById('result-zone');
const previewContainer = document.getElementById('preview-container');
const dlBtn = document.getElementById('dl-btn');
const dlBtnJa = document.getElementById('dl-btn-ja');
const dlFileName = document.getElementById('dl-file-name');
const dlFileSize = document.getElementById('dl-file-size'); // 💡 サイズ用の要素を取得

let currentFormat = 'jpeg'; // デフォルトはJPG
let currentImgElement = null;
let originalFileName = 'converted';
let currentLang = 'ja'; // デフォルトは日本語

// 🖱️ エリアをクリックしたらファイル選択を開く
dropZone.addEventListener('click', () => fileInput.click());

// 🧲 ドラッグ＆ドロップのイベント制御
['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.add('dragover');
    }, false);
});

['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.remove('dragover');
    }, false);
});

// 📥 ドロップされた瞬間の処理
dropZone.addEventListener('drop', (e) => {
    const files = e.dataTransfer.files;
    if (files.length > 0) handleFile(files[0]);
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) handleFile(e.target.files[0]);
});

// 🌐 言語切り替えロジック
function switchLanguage(lang) {
    currentLang = lang;
    document.getElementById('lang-ja').classList.toggle('active', lang === 'ja');
    document.getElementById('lang-en').classList.toggle('active', lang === 'en');

    const translatableElements = document.querySelectorAll('[data-ja]');
    translatableElements.forEach(el => {
        if (el.id === 'dl-btn-ja') return;
        el.textContent = el.getAttribute(`data-${lang}`);
    });

    updateDownloadButtonText();
}

// 🔄 出力フォーマット（JPG/PNG）の切り替え
function setFormat(format) {
    currentFormat = format;
    document.getElementById('btn-jpg').classList.toggle('active', format === 'jpeg');
    document.getElementById('btn-png').classList.toggle('active', format === 'png');
    
    updateDownloadButtonText();
}

// 📥 ダウンロードボタンのテキスト（ファイル名、サイズ、言語）を更新
function updateDownloadButtonText() {
    if (!currentImgElement) return;

    const ext = currentFormat === 'jpeg' ? 'jpg' : 'png';
    const typeLabel = currentFormat === 'jpeg' ? 'JPG' : 'PNG';
    
    // 1️⃣ ファイル名の表示
    dlFileName.textContent = `${originalFileName}.${ext}`;

    // 2️⃣ 💡 変換後のファイルサイズを裏側で計算して表示
    const sizeString = calculateExpectedSize();
    dlFileSize.textContent = sizeString;

    // 3️⃣ 左側のテキスト表示
    if (currentLang === 'ja') {
        dlBtnJa.textContent = `${typeLabel}をダウンロード`;
    } else {
        dlBtnJa.textContent = `Download ${typeLabel}`;
    }
}

// 🧮 💡 変換後のファイルサイズ（KB/MB）を計算するロジック
function calculateExpectedSize() {
    if (!currentImgElement) return '0 KB';

    // 仮想のCanvasを作って現在の設定でデータ化してみる
    const canvas = document.createElement('canvas');
    canvas.width = currentImgElement.width;
    canvas.height = currentImgElement.height;
    const ctx = canvas.getContext('2d');
    
    if (currentFormat === 'jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(currentImgElement, 0, 0);
    
    // Base64の文字列を取得
    const dataUrl = canvas.toDataURL('image/' + currentFormat, 0.92);
    
    // Base64の文字数から実際のバイト数を計算
    const head = 'data:image/' + currentFormat + ';base64,';
    const sizeInBytes = Math.round((dataUrl.length - head.length) * 3 / 4);
    
    // KB または MB に綺麗にフォーマット
    if (sizeInBytes < 1024 * 1024) {
        return `${(sizeInBytes / 1024).toFixed(1)} KB`;
    } else {
        return `${(sizeInBytes / (1024 * 1024)).toFixed(2)} MB`;
    }
}

// 🛠️ WebPファイルを読み込む処理
function handleFile(file) {
    if (!file.type.match('image/webp') && !file.name.endsWith('.webp')) {
        const errorMsg = currentLang === 'ja' ? 'WebP形式の画像を選択してください。' : 'Please select a WebP image file.';
        alert(errorMsg);
        return;
    }

    originalFileName = file.name.substring(0, file.name.lastIndexOf('.')) || 'image';

    const reader = new FileReader();
    reader.onload = function(event) {
        const img = new Image();
        img.onload = function() {
            currentImgElement = img;
            
            previewContainer.innerHTML = '';
            previewContainer.appendChild(img);
            
            updateDownloadButtonText();
            resultZone.style.display = 'block';
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

// 📥 変換してダウンロードを実行する処理
dlBtn.addEventListener('click', () => {
    if (!currentImgElement) return;

    const canvas = document.createElement('canvas');
    canvas.width = currentImgElement.width;
    canvas.height = currentImgElement.height;
    const ctx = canvas.getContext('2d');

    if (currentFormat === 'jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.drawImage(currentImgElement, 0, 0);

    const ext = currentFormat === 'jpeg' ? 'jpg' : 'png';
    const dataUrl = canvas.toDataURL('image/' + currentFormat, 0.92);

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = originalFileName + '.' + ext;
    link.click();
});