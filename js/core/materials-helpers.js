/**
 * Vật liệu 3D, họa tiết bề mặt (procedural textures) và các hàm dựng hình học cơ bản.
 */
window.House3D = window.House3D || {};

(function (ns) {
  function fillRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  function makeTileTexture(bgHex, lineHex, stepPx, repX, repY) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = lineHex;
    ctx.lineWidth = 2;
    for (var i = 0; i <= 256; i += stepPx) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX || 6, repY || 4);
    return tex;
  }

  function makeMarbleTexture(bgHex, veinHex) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = veinHex;
    ctx.lineWidth = 1.6;
    for (var i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 34);
      ctx.bezierCurveTo(85, i * 34 + 14, 170, i * 34 - 14, 256, i * 34 + 6);
      ctx.stroke();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makeBambooTexture() {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#dcb068';
    ctx.fillRect(0, 0, 128, 128);
    for (var y = 0; y < 128; y += 6) {
      ctx.fillStyle = (y % 12 === 0) ? '#c28f43' : '#e8c484';
      ctx.fillRect(0, y, 128, 4);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 4);
    return tex;
  }

  // Hoa văn gạch bông trang trí ốp bếp tinh tế (họa tiết hình học Đông Dương xanh ngọc - vàng đồng trên nền kem sứ)
  function makePatternTileTexture(repX, repY) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 256);
    for (var gx = 0; gx < 2; gx++) {
      for (var gy = 0; gy < 2; gy++) {
        var ox = gx * 128;
        var oy = gy * 128;
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 3;
        ctx.strokeRect(ox + 2, oy + 2, 124, 124);
        // Khung viền mảnh xanh cổ vịt
        ctx.strokeStyle = '#0d9488';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(ox + 14, oy + 14, 100, 100);
        // Hoa văn thoi & cánh hoa giữa viên gạch
        ctx.fillStyle = '#ccfbf1';
        ctx.beginPath();
        ctx.moveTo(ox + 64, oy + 22);
        ctx.lineTo(ox + 106, oy + 64);
        ctx.lineTo(ox + 64, oy + 106);
        ctx.lineTo(ox + 22, oy + 64);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Nhụy hoa vàng đồng ấm
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.arc(ox + 64, oy + 64, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ox + 64, oy + 64, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX || 5, repY || 2);
    return tex;
  }

  // Bề mặt nan cửa cuốn hợp kim nhôm sơn tĩnh điện có rãnh sọc ngang & hàng lỗ thoáng
  function makeShutterSlatTexture() {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#aeb9c6';
    ctx.fillRect(0, 0, 256, 512);
    var slatH = 16;
    for (var y = 0; y < 512; y += slatH) {
      var grad = ctx.createLinearGradient(0, y, 0, y + slatH);
      grad.addColorStop(0.0, '#dce4ee');
      grad.addColorStop(0.35, '#b8c3d0');
      grad.addColorStop(0.78, '#8d9baa');
      grad.addColorStop(1.0, '#334155');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, 256, slatH - 1);
      // Khe âm khớp nối nan cửa cuốn rõ nét
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, y + slatH - 2, 256, 2);
      // Các khe thoáng gió đặc trưng của cửa cuốn tự động thế hệ mới ở nửa trên
      if (y < 240 && (y / slatH) % 2 === 1) {
        ctx.fillStyle = '#1e293b';
        for (var sx = 14; sx < 244; sx += 28) {
          ctx.fillRect(sx, y + 6, 14, 3);
        }
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 2);
    return tex;
  }

  // Vân vải dệt Linen dày rõ sớ cho rèm cửa xếp ly 3D
  function makeFabricWeaveTexture(baseHex, stripeHex) {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = stripeHex;
    for (var x = 0; x < 128; x += 4) {
      ctx.fillRect(x, 0, 1, 128);
    }
    for (var y = 0; y < 128; y += 6) {
      ctx.fillRect(0, y, 128, 1);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 6);
    return tex;
  }

  // Họa tiết Đá Porcelain / Granite vân mây tự nhiên khổ chuẩn 600 × 600 mm (1 ô = 0,60 × 0,60 m đúng tỷ lệ mét thực tế!)
  function makeStone600Texture(bgHex, veinHex1, veinHex2, groutHex) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 256);
    // Vân đá cẩm thạch tự nhiên mềm mại
    ctx.strokeStyle = veinHex1;
    ctx.lineWidth = 2.2;
    for (var i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 32 + i * 48);
      ctx.bezierCurveTo(78, 12 + i * 50, 168, 64 + i * 42, 256, 28 + i * 48);
      ctx.stroke();
    }
    ctx.strokeStyle = veinHex2;
    ctx.lineWidth = 1.2;
    for (var j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.moveTo(20 + j * 55, 0);
      ctx.bezierCurveTo(55 + j * 45, 90, 10 + j * 60, 175, 45 + j * 55, 256);
      ctx.stroke();
    }
    // Mạch ron gạch 600×600 sắc nét 4 cạnh
    ctx.strokeStyle = groutHex;
    ctx.lineWidth = 5;
    ctx.strokeRect(0, 0, 256, 256);
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    // ExtrudeGeometry dùng đơn vị UV = 1 mét -> repeat = 1 / 0.60 = 1.6667 viên/mét => ĐÚNG CHUẨN VIÊN ĐÁ 600 × 600 MM!
    tex.repeat.set(1 / 0.60, 1 / 0.60);
    return tex;
  }

  // Gạch đá chống trơn lát Ban công ngoài trời khổ chuẩn 400 × 400 mm sắc nét, đặc khối 100% (không bị nhòe lặp nhỏ trên ExtrudeGeometry!)
  function makeBalconyStone400Texture() {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#cfd8e3';
    ctx.fillRect(0, 0, 256, 256);
    // Hạt nhám đá granite chống trơn tinh tế
    ctx.fillStyle = '#bac6d4';
    for (var i = 0; i < 24; i++) {
      ctx.fillRect((i * 73) % 240, (i * 41) % 240, 10, 6);
    }
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 7;
    ctx.strokeRect(0, 0, 256, 256);
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1 / 0.40, 1 / 0.40); // Đúng chuẩn viên gạch ban công 400 × 400 mm rõ từng đường mạch!
    return tex;
  }

  // Sàn gỗ công nghiệp / gạch giả gỗ Tầng 2 sắc nét đúng tỷ lệ mét cho ExtrudeGeometry
  function makeWoodPlankMeterTexture() {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#e7cfa8';
    ctx.fillRect(0, 0, 256, 256);
    for (var row = 0; row < 4; row++) {
      var y = row * 64;
      ctx.fillStyle = (row % 2 === 0) ? '#e9d3af' : '#dfc398';
      ctx.fillRect(0, y, 256, 62);
      ctx.strokeStyle = '#b99362';
      ctx.lineWidth = 3;
      ctx.strokeRect(0, y, 256, 64);
      var jx = (row % 2 === 0) ? 128 : 64;
      ctx.beginPath();
      ctx.moveTo(jx, y);
      ctx.lineTo(jx, y + 64);
      ctx.stroke();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1 / 0.80, 1 / 0.80);
    return tex;
  }

  // Bề mặt Gương soi nhà vệ sinh tráng bạc sáng trắng (có ánh phản chiếu chéo nhẹ để luôn trắng sáng rõ nét trong 3D, không bao giờ bị đen!)
  function makeWhiteMirrorTexture() {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    var ctx = c.getContext('2d');
    var grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0.0, '#ffffff');
    grad.addColorStop(0.35, '#f1f7fd');
    grad.addColorStop(0.65, '#ffffff');
    grad.addColorStop(1.0, '#e6f0fa');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    // Vệt ánh gương bóng chéo tinh tế màu trắng tinh
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.lineTo(84, 0);
    ctx.lineTo(0, 112);
    ctx.lineTo(0, 46);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(148, 0);
    ctx.lineTo(182, 0);
    ctx.lineTo(0, 230);
    ctx.lineTo(0, 188);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#dbe7f3';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 248, 248);
    return new THREE.CanvasTexture(c);
  }

  ns.createMaterialsAndHelpers = function () {
    var mats = {
      ground: new THREE.MeshStandardMaterial({ color: 0xcfdbe7, roughness: 0.95, transparent: false, opacity: 1.0 }),
      floorTile: new THREE.MeshStandardMaterial({ map: makeStone600Texture('#f6f8fb', '#dbe4ef', '#cbd5e1', '#94a3b8'), roughness: 0.42, metalness: 0.05, transparent: false, opacity: 1.0 }),
      floorStoneCream: makeStone600Texture('#f6f8fb', '#dbe4ef', '#cbd5e1', '#94a3b8'),
      floorStoneGold: makeStone600Texture('#f7efe1', '#e2c9a0', '#d4af7a', '#9c7c54'),
      floorStoneGray: makeStone600Texture('#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b'),
      woodFloor: new THREE.MeshStandardMaterial({ map: makeWoodPlankMeterTexture(), roughness: 0.68 }),
      balconyTile: new THREE.MeshStandardMaterial({ map: makeBalconyStone400Texture(), roughness: 0.72 }),
      wcTile: new THREE.MeshStandardMaterial({ map: makeTileTexture('#d8eefc', '#a3d0ee', 42, 4, 4), roughness: 0.68 }),
      wallOuter: new THREE.MeshStandardMaterial({ color: 0xd5e1ee, roughness: 0.78, transparent: false, opacity: 1.0 }),
      wallInner: new THREE.MeshStandardMaterial({ color: 0xe6cba0, roughness: 0.78, transparent: false, opacity: 1.0 }),
      concrete: new THREE.MeshStandardMaterial({ color: 0xc2cedb, roughness: 0.86, transparent: false, opacity: 1.0 }),
      structExist: new THREE.MeshStandardMaterial({ color: 0x5b6b7f, roughness: 0.66, metalness: 0.10 }),
      structFooting: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.74, metalness: 0.08 }),
      structPile: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.80 }),
      structAddedCol: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.14 }),
      structAddedBeam: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.50, metalness: 0.12 }),
      ceilSlab150: new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.55, transparent: true, opacity: 0.52, depthWrite: false }),
      pipeSoilRed: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.34, metalness: 0.12 }),
      pipeWasteGreen: new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.36, metalness: 0.10 }),
      pipeSupplyBlue: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.32, metalness: 0.15 }),
      pipeMainFeedCyan: new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.30, metalness: 0.18 }),
      pipeHotOrange: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.15 }),
      pipeRainTeal: new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.38, metalness: 0.12 }),
      septicMat: new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.65, transparent: true, opacity: 0.84 }),
      waterTankMat: new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.55, transparent: true, opacity: 0.76 }),
      waterSurfaceMat: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.20, transparent: true, opacity: 0.48 }),
      shaftBoxMat: new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6, transparent: true, opacity: 0.36, depthWrite: false }),
      stairConcrete: new THREE.MeshStandardMaterial({ color: 0xe1e7ef, roughness: 0.84 }),
      stairRiser: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.76 }),
      treadCream: new THREE.MeshStandardMaterial({ map: makeMarbleTexture('#f4ead9', '#dac7ab'), roughness: 0.46 }),
      treadWood: new THREE.MeshStandardMaterial({ map: makeTileTexture('#d8ab70', '#be8f52', 48, 2, 2), roughness: 0.58 }),
      treadGray: new THREE.MeshStandardMaterial({ map: makeMarbleTexture('#dce3ec', '#c0ccd9'), roughness: 0.46 }),
      graniteBlack: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.12 }),
      aluminum: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.48 }),
      kDoorWhite: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38, metalness: 0.08 }),
      frostedGlass: new THREE.MeshStandardMaterial({ color: 0xdff1fb, roughness: 0.25, transparent: true, opacity: 0.78 }),
      glass: new THREE.MeshStandardMaterial({ color: 0xb5e2fc, roughness: 0.14, metalness: 0.08, transparent: true, opacity: 0.36, depthWrite: false }),
      stainless: new THREE.MeshStandardMaterial({ color: 0xd4e4f7, roughness: 0.28, metalness: 0.72 }),
      steel: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.44, metalness: 0.58 }),
      balusterLight: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.42, metalness: 0.48 }),
      oak: new THREE.MeshStandardMaterial({ color: 0xd4a36a, roughness: 0.64 }),
      oakDark: new THREE.MeshStandardMaterial({ color: 0x9e6d3d, roughness: 0.70 }),
      ceramic: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.24 }),
      mirrorWhite: new THREE.MeshStandardMaterial({ map: makeWhiteMirrorTexture(), color: 0xffffff, emissive: 0xe6f0fa, emissiveIntensity: 0.22, roughness: 0.12, metalness: 0.05 }),
      sofaGreen: new THREE.MeshStandardMaterial({ color: 0x36826e, roughness: 0.85 }),
      sofaBeige: new THREE.MeshStandardMaterial({ color: 0xe2d4c0, roughness: 0.85 }),
      bedSheet: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.88 }),
      blanketBlue: new THREE.MeshStandardMaterial({ color: 0x5698f0, roughness: 0.86 }),
      blanketSage: new THREE.MeshStandardMaterial({ color: 0x8299b0, roughness: 0.86 }),
      cabinetWhite: new THREE.MeshStandardMaterial({ color: 0xf9fbfd, roughness: 0.58 }),
      screenDark: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.24 }),
      scooterRed: new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.36, metalness: 0.22 }),
      scooterBlue: new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.36, metalness: 0.22 }),
      leaf: new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.76 }),
      leafDeep: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.80 }),
      leafFresh: new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.72 }),
      flower: new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.62 }),
      flowerMagenta: new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.58 }),
      flowerSoftPink: new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.64 }),
      richSoil: new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.94 }),
      pot: new THREE.MeshStandardMaterial({ color: 0xc2783c, roughness: 0.82 }),
      exhaustCyan: new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.38 }),
      shutterGray: new THREE.MeshStandardMaterial({ map: makeShutterSlatTexture(), roughness: 0.36, metalness: 0.52 }),
      shutterRail: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.34, metalness: 0.62 }),
      oneWayMirrorOut: new THREE.MeshStandardMaterial({ color: 0x6b8cae, roughness: 0.08, metalness: 0.90, transparent: true, opacity: 0.90, side: THREE.FrontSide }),
      oneWayClearIn: new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.12, metalness: 0.06, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.FrontSide }),
      pvcClearSheet: new THREE.MeshStandardMaterial({ color: 0xdcfce7, emissive: 0xbae6fd, emissiveIntensity: 0.14, roughness: 0.06, metalness: 0.08, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }),
      pvcMagStrip: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.22, metalness: 0.25, transparent: true, opacity: 0.62, side: THREE.DoubleSide }),
      elecConduitOrange: new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.34, metalness: 0.12 }),
      elecLightWireGold: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.32, metalness: 0.16 }),
      elecPowerPurple: new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.34, metalness: 0.16 }),
      elecPanelMat: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.28 }),
      sinkBowlInner: new THREE.MeshStandardMaterial({ color: 0x9fb2c8, roughness: 0.26, metalness: 0.78 }),
      roofSheet: new THREE.MeshStandardMaterial({ color: 0x2f5d62, roughness: 0.46, metalness: 0.32, side: THREE.DoubleSide }),
      roofRib: new THREE.MeshStandardMaterial({ color: 0x23484c, roughness: 0.42, metalness: 0.36 }),
      trussSteel: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.38, metalness: 0.55 }),
      purlinGalv: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.68 }),
      braceRod: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.36, metalness: 0.52 }),
      ceilTee: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.30, metalness: 0.58 }),
      ceilTile: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.86, transparent: false, opacity: 1.0 }),
      hangerRod: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.65 }),
      bamboo: new THREE.MeshStandardMaterial({ map: makeBambooTexture(), roughness: 0.82, side: THREE.DoubleSide }),
      curtain: new THREE.MeshStandardMaterial({ map: makeFabricWeaveTexture('#cfbaa0', '#bca385'), roughness: 0.80, side: THREE.DoubleSide }),
      curtainFoldDark: new THREE.MeshStandardMaterial({ map: makeFabricWeaveTexture('#b89f82', '#a3896b'), roughness: 0.84, side: THREE.DoubleSide }),
      washer: new THREE.MeshStandardMaterial({ color: 0xeef2f7, roughness: 0.36, metalness: 0.15 }),
      fridgeSteel: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.30, metalness: 0.62 }),
      backsplashGlass: new THREE.MeshStandardMaterial({ map: makePatternTileTexture(4, 2), roughness: 0.25, metalness: 0.05 }),
      artCanvas1: new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.65 }),
      artCanvas2: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 }),
      warmLamp: new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.45, roughness: 0.3 })
    };

    var edgeLineMat = new THREE.LineBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.50 });
    var wallEdgeMat = new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.72 });
    var structEdgeMat = new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.60 });

    function addEdges(mesh, threshold, customEdgeMat) {
      var geo = new THREE.EdgesGeometry(mesh.geometry, threshold || 24);
      mesh.add(new THREE.LineSegments(geo, customEdgeMat || edgeLineMat));
    }

    function createBox(w, h, d, x, y, z, mat, withEdges) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      if (withEdges !== false) addEdges(m, 24);
      return m;
    }

    function createCyl(rt, rb, h, seg, x, y, z, mat) {
      var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
      m.position.set(x, y, z);
      return m;
    }

    function createPolySlab(pts, thickness, yBottom, mat, withEdges) {
      var shape = new THREE.Shape();
      shape.moveTo(pts[0][0], -pts[0][1]);
      for (var i = 1; i < pts.length; i++) {
        shape.lineTo(pts[i][0], -pts[i][1]);
      }
      shape.closePath();
      var geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
      var mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = yBottom;
      if (withEdges !== false) addEdges(mesh, 20);
      return mesh;
    }

    function createSegmentTube(p1, p2, radius, mat) {
      var dir = new THREE.Vector3().subVectors(p2, p1);
      var len = dir.length();
      if (len < 0.001) return new THREE.Group();
      var cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10), mat);
      cyl.position.copy(p1).add(p2).multiplyScalar(0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      return cyl;
    }

    function createBeamBetween(x1, z1, x2, z2, bWidth, hDepth, yTop, mat) {
      var dx = x2 - x1;
      var dz = z2 - z1;
      var len = Math.hypot(dx, dz);
      if (len < 0.01) return new THREE.Group();
      var m = new THREE.Mesh(new THREE.BoxGeometry(bWidth, hDepth, len), mat);
      m.position.set((x1 + x2) / 2, yTop - hDepth / 2, (z1 + z2) / 2);
      m.rotation.y = Math.atan2(dx, dz);
      addEdges(m, 20, structEdgeMat);
      return m;
    }

    var wallEntries = [];
    var overheadCutMeshes = [];
    function addWallBox(parent, w, h, d, x, y, z, mat, withEdges) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      if (withEdges !== false) addEdges(m, 24, wallEdgeMat);
      parent.add(m);
      wallEntries.push({ mesh: m, origH: h, origY: y });
      return m;
    }

    return {
      mats: mats,
      edgeLineMat: edgeLineMat,
      wallEdgeMat: wallEdgeMat,
      structEdgeMat: structEdgeMat,
      wallEntries: wallEntries,
      overheadCutMeshes: overheadCutMeshes,
      fillRoundRect: fillRoundRect,
      addEdges: addEdges,
      createBox: createBox,
      createCyl: createCyl,
      createPolySlab: createPolySlab,
      createSegmentTube: createSegmentTube,
      createBeamBetween: createBeamBetween,
      addWallBox: addWallBox
    };
  };
})(window.House3D);
