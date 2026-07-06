let currentFormat = 'png';

function updatePreviews() {
    const ext = currentFormat === 'jpeg' ? 'jpg' : 'png';
    document.getElementById('preview-black').textContent = 'black_1px.' + ext;
    document.getElementById('preview-white').textContent = 'white_1px.' + ext;
    document.getElementById('preview-transparent').textContent = 'transparent_1px.' + ext;

    const sizeText = currentFormat === 'jpeg' ? 'approx. 320 B' : 'approx. 70 B';
    const transSizeText = currentFormat === 'jpeg' ? '-' : 'approx. 50 B';

    document.getElementById('size-black').textContent = sizeText;
    document.getElementById('size-white').textContent = sizeText;
    document.getElementById('size-transparent').textContent = transSizeText;
}

function setFormat(format) {
    currentFormat = format;
    document.getElementById('btn-png').classList.toggle('active', format === 'png');
    document.getElementById('btn-jpg').classList.toggle('active', format === 'jpeg');

    const transBtn = document.getElementById('btn-transparent');
    if (format === 'jpeg') {
        transBtn.classList.add('disabled-btn');
    } else {
        transBtn.classList.remove('disabled-btn');
    }
    updatePreviews();
}

function download1px(color, name) {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d');

    if (color === 'transparent') {
        ctx.clearRect(0, 0, 1, 1);
    } else {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
    }

    const mimeType = 'image/' + currentFormat;
    const fileExtension = currentFormat === 'jpeg' ? 'jpg' : 'png';
    
    const dataUrl = canvas.toDataURL(mimeType);
    const link = document.createElement('a');
    link.download = name + '_1px.' + fileExtension;
    link.href = dataUrl;
    link.click();
}

// 初期化実行
updatePreviews();