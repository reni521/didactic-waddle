export function condensation(ctx, random) {
  ctx.save();
  for (let i = 0; i < 1450; i++) {
    const x = random() * 1536;
    const y = 55 + random() * 910;
    if (Math.abs(x - 768) < 180 && y > 115 && y < 905 && random() < .83) continue;
    const r = 1.1 + Math.pow(random(), 3.4) * 6.8;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 1 + random() * .28);
    ctx.globalAlpha = .5 + random() * .4;
    const drop = ctx.createRadialGradient(-r * .26, -r * .32, 0, 0, 0, r);
    drop.addColorStop(0, '#ffffff95');
    drop.addColorStop(.28, '#ffffff15');
    drop.addColorStop(.64, '#00000016');
    drop.addColorStop(.89, '#00000065');
    drop.addColorStop(1, '#ffffff58');
    ctx.fillStyle = drop;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    if (r > 2.5) {
      ctx.fillStyle = '#ffffffce';
      ctx.beginPath(); ctx.ellipse(-r*.32, -r*.4, r*.25, r*.13, -.5, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#ffffff6a'; ctx.lineWidth = Math.max(.5, r*.11);
      ctx.beginPath(); ctx.arc(0, 0, r*.74, .55, 1.75); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
