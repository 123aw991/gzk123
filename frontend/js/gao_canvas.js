/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * canvas 粒子背景动画
 */
(function () {
  var gaoCanvas = document.getElementById('gao_canvas');
  if (!gaoCanvas) {
    return;
  }

  var gaoCtx = gaoCanvas.getContext('2d');
  var gaoDpr = Math.min(window.devicePixelRatio || 1, 2);
  var gaoWidth = 0;
  var gaoHeight = 0;
  var gaoParticles = [];
  var gaoMouse = { x: null, y: null, radius: 140 };
  var gaoAnimationId = null;

  function gaoResize() {
    gaoWidth = window.innerWidth;
    gaoHeight = window.innerHeight;
    gaoCanvas.width = gaoWidth * gaoDpr;
    gaoCanvas.height = gaoHeight * gaoDpr;
    gaoCanvas.style.width = gaoWidth + 'px';
    gaoCanvas.style.height = gaoHeight + 'px';
    gaoCtx.setTransform(gaoDpr, 0, 0, gaoDpr, 0, 0);
    gaoInitParticles();
  }

  function gaoInitParticles() {
    var gaoCount = Math.min(120, Math.floor((gaoWidth * gaoHeight) / 14000));
    gaoParticles = [];
    for (var gaoI = 0; gaoI < gaoCount; gaoI++) {
      gaoParticles.push({
        gaoX: Math.random() * gaoWidth,
        gaoY: Math.random() * gaoHeight,
        gaoVx: (Math.random() - 0.5) * 0.45,
        gaoVy: (Math.random() - 0.5) * 0.45,
        gaoR: Math.random() * 1.8 + 0.7
      });
    }
  }

  function gaoDraw() {
    gaoCtx.clearRect(0, 0, gaoWidth, gaoHeight);

    for (var gaoI = 0; gaoI < gaoParticles.length; gaoI++) {
      var gaoP = gaoParticles[gaoI];
      gaoP.gaoX += gaoP.gaoVx;
      gaoP.gaoY += gaoP.gaoVy;

      if (gaoP.gaoX < 0 || gaoP.gaoX > gaoWidth) {
        gaoP.gaoVx *= -1;
      }
      if (gaoP.gaoY < 0 || gaoP.gaoY > gaoHeight) {
        gaoP.gaoVy *= -1;
      }

      if (gaoMouse.x !== null) {
        var gaoDx = gaoP.gaoX - gaoMouse.x;
        var gaoDy = gaoP.gaoY - gaoMouse.y;
        var gaoDist = Math.sqrt(gaoDx * gaoDx + gaoDy * gaoDy);
        if (gaoDist < gaoMouse.radius && gaoDist > 0) {
          var gaoForce = (gaoMouse.radius - gaoDist) / gaoMouse.radius;
          gaoP.gaoX += (gaoDx / gaoDist) * gaoForce * 1.6;
          gaoP.gaoY += (gaoDy / gaoDist) * gaoForce * 1.6;
        }
      }

      gaoCtx.beginPath();
      gaoCtx.arc(gaoP.gaoX, gaoP.gaoY, gaoP.gaoR, 0, Math.PI * 2);
      gaoCtx.fillStyle = 'rgba(79, 209, 197, 0.75)';
      gaoCtx.fill();
    }

    for (var gaoJ = 0; gaoJ < gaoParticles.length; gaoJ++) {
      for (var gaoK = gaoJ + 1; gaoK < gaoParticles.length; gaoK++) {
        var gaoA = gaoParticles[gaoJ];
        var gaoB = gaoParticles[gaoK];
        var gaoLinkDx = gaoA.gaoX - gaoB.gaoX;
        var gaoLinkDy = gaoA.gaoY - gaoB.gaoY;
        var gaoLinkDist = Math.sqrt(gaoLinkDx * gaoLinkDx + gaoLinkDy * gaoLinkDy);
        if (gaoLinkDist < 120) {
          gaoCtx.beginPath();
          gaoCtx.moveTo(gaoA.gaoX, gaoA.gaoY);
          gaoCtx.lineTo(gaoB.gaoX, gaoB.gaoY);
          gaoCtx.strokeStyle = 'rgba(111, 140, 255, ' + (0.22 * (1 - gaoLinkDist / 120)) + ')';
          gaoCtx.lineWidth = 1;
          gaoCtx.stroke();
        }
      }
    }

    gaoAnimationId = window.requestAnimationFrame(gaoDraw);
  }

  window.addEventListener('resize', gaoResize);
  window.addEventListener('mousemove', function (gaoEvent) {
    gaoMouse.x = gaoEvent.clientX;
    gaoMouse.y = gaoEvent.clientY;
  });
  window.addEventListener('mouseleave', function () {
    gaoMouse.x = null;
    gaoMouse.y = null;
  });

  if (gaoAnimationId) {
    window.cancelAnimationFrame(gaoAnimationId);
  }
  gaoResize();
  gaoDraw();
})();
