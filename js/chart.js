/**
 * Monkeytype-Style SVG Performance Chart
 * - Clean cubic-bezier spline curves for Net WPM & Raw WPM
 * - Clean rounded Y-axis intervals (multiples of 10/20/25)
 * - Collision-free X-axis second ticks
 * - Subtle '×' error markers and interactive hover crosshair + tooltip
 */

class ResultChart {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  render(samples) {
    if (!this.container) return;
    this.container.innerHTML = "";

    let data = Array.isArray(samples) ? [...samples] : [];
    if (data.length === 0) {
      data = [{ sec: 1, wpm: 0, raw: 0, errors: 0 }];
    }
    if (data.length === 1) {
      data = [
        { sec: 0, wpm: data[0].wpm, raw: data[0].raw, errors: 0 },
        data[0]
      ];
    }

    const W = 720;
    const H = 195;
    const padL = 48;
    const padR = 20;
    const padT = 14;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const peakVal = Math.max(20, ...data.map(s => Math.max(s.wpm || 0, s.raw || 0)));
    const tickStep = peakVal <= 40 ? 10 : peakVal <= 100 ? 20 : peakVal <= 160 ? 25 : 40;
    const yMax = Math.ceil(peakVal / tickStep) * tickStep;

    const xForIdx = (i) => padL + (i / Math.max(1, data.length - 1)) * plotW;
    const yForVal = (v) => padT + plotH - (Math.min(yMax, Math.max(0, v)) / yMax) * plotH;

    const smoothPath = (pts) => {
      if (pts.length < 2) return "";
      let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[i + 1];
        const cx = ((x0 + x1) / 2).toFixed(1);
        d += ` C ${cx} ${y0.toFixed(1)}, ${cx} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      }
      return d;
    };

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.style.overflow = "visible";

    // Area gradient under Net WPM curve
    const defs = document.createElementNS(svgNS, "defs");
    defs.innerHTML = `
      <linearGradient id="wpmAreaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--main-color)" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="var(--main-color)" stop-opacity="0.01"/>
      </linearGradient>
    `;
    svg.appendChild(defs);

    // Y-axis title ("Words per Minute")
    const yAxisTitle = document.createElementNS(svgNS, "text");
    yAxisTitle.setAttribute("x", 12);
    yAxisTitle.setAttribute("y", padT + plotH / 2);
    yAxisTitle.setAttribute("text-anchor", "middle");
    yAxisTitle.setAttribute("fill", "var(--sub-color)");
    yAxisTitle.setAttribute("font-size", "10");
    yAxisTitle.setAttribute("font-family", "Outfit, sans-serif");
    yAxisTitle.setAttribute("opacity", "0.75");
    yAxisTitle.setAttribute("transform", `rotate(-90 12 ${padT + plotH / 2})`);
    yAxisTitle.textContent = "Words per Minute";
    svg.appendChild(yAxisTitle);

    // Clean horizontal gridlines at clean multiples
    for (let val = 0; val <= yMax; val += tickStep) {
      const y = yForVal(val);
      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("x1", padL);
      line.setAttribute("x2", W - padR);
      line.setAttribute("y1", y);
      line.setAttribute("y2", y);
      line.setAttribute("stroke", "var(--sub-color)");
      line.setAttribute("stroke-opacity", val === 0 ? "0.22" : "0.12");
      line.setAttribute("stroke-width", "1");
      svg.appendChild(line);

      const label = document.createElementNS(svgNS, "text");
      label.setAttribute("x", padL - 9);
      label.setAttribute("y", y + 3.5);
      label.setAttribute("text-anchor", "end");
      label.setAttribute("fill", "var(--sub-color)");
      label.setAttribute("font-size", "10.5");
      label.setAttribute("font-family", "JetBrains Mono, monospace");
      label.textContent = val;
      svg.appendChild(label);
    }

    // Collision-free X-axis labels & subtle vertical gridlines
    const maxLabels = 8;
    const xStep = Math.max(1, Math.ceil((data.length - 1) / maxLabels));
    const minPxGap = 36;
    let lastLabelX = -Infinity;

    data.forEach((s, i) => {
      const x = xForIdx(i);
      const isLast = i === data.length - 1;
      const shouldConsider = i === 0 || i % xStep === 0 || isLast;
      if (!shouldConsider) return;

      // Avoid penultimate tick colliding with final tick
      if (!isLast && xForIdx(data.length - 1) - x < minPxGap) return;
      if (x - lastLabelX < minPxGap && !isLast) return;

      lastLabelX = x;

      const vline = document.createElementNS(svgNS, "line");
      vline.setAttribute("x1", x);
      vline.setAttribute("x2", x);
      vline.setAttribute("y1", padT);
      vline.setAttribute("y2", padT + plotH);
      vline.setAttribute("stroke", "var(--sub-color)");
      vline.setAttribute("stroke-opacity", "0.08");
      vline.setAttribute("stroke-width", "1");
      svg.appendChild(vline);

      const txt = document.createElementNS(svgNS, "text");
      txt.setAttribute("x", x);
      txt.setAttribute("y", H - 6);
      txt.setAttribute("text-anchor", "middle");
      txt.setAttribute("fill", "var(--sub-color)");
      txt.setAttribute("font-size", "10.5");
      txt.setAttribute("font-family", "JetBrains Mono, monospace");
      txt.textContent = `${s.sec}`;
      svg.appendChild(txt);
    });

    const rawPts = data.map((s, i) => [xForIdx(i), yForVal(s.raw)]);
    const wpmPts = data.map((s, i) => [xForIdx(i), yForVal(s.wpm)]);

    // Smooth Raw WPM dashed curve
    const rawD = smoothPath(rawPts);
    const rawPath = document.createElementNS(svgNS, "path");
    rawPath.setAttribute("d", rawD);
    rawPath.setAttribute("fill", "none");
    rawPath.setAttribute("stroke", "var(--sub-color)");
    rawPath.setAttribute("stroke-width", "1.8");
    rawPath.setAttribute("stroke-dasharray", "4 4");
    rawPath.setAttribute("opacity", "0.75");
    svg.appendChild(rawPath);

    // Smooth Net WPM area & line
    const wpmD = smoothPath(wpmPts);
    const areaD = `${wpmD} L ${wpmPts[wpmPts.length - 1][0].toFixed(1)} ${(padT + plotH).toFixed(1)} L ${wpmPts[0][0].toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
    const areaPath = document.createElementNS(svgNS, "path");
    areaPath.setAttribute("d", areaD);
    areaPath.setAttribute("fill", "url(#wpmAreaGrad)");
    svg.appendChild(areaPath);

    const wpmLine = document.createElementNS(svgNS, "path");
    wpmLine.setAttribute("d", wpmD);
    wpmLine.setAttribute("fill", "none");
    wpmLine.setAttribute("stroke", "var(--main-color)");
    wpmLine.setAttribute("stroke-width", "2.6");
    wpmLine.setAttribute("stroke-linecap", "round");
    svg.appendChild(wpmLine);

    // Tooltip
    const tooltip = document.createElement("div");
    tooltip.className = "chart-tooltip hidden";
    this.container.appendChild(svg);
    this.container.appendChild(tooltip);

    // Points & crisp '×' error markers
    data.forEach((s, i) => {
      const cx = xForIdx(i);
      const cy = yForVal(s.wpm);

      if (s.errors > 0) {
        const errY = Math.max(padT + 8, cy - 12);
        const cross = document.createElementNS(svgNS, "g");
        cross.innerHTML = `
          <line x1="${cx - 3.2}" y1="${errY - 3.2}" x2="${cx + 3.2}" y2="${errY + 3.2}" stroke="var(--error-color)" stroke-width="1.9" stroke-linecap="round"/>
          <line x1="${cx + 3.2}" y1="${errY - 3.2}" x2="${cx - 3.2}" y2="${errY + 3.2}" stroke="var(--error-color)" stroke-width="1.9" stroke-linecap="round"/>
        `;
        svg.appendChild(cross);
      }

      const dot = document.createElementNS(svgNS, "circle");
      dot.setAttribute("cx", cx);
      dot.setAttribute("cy", cy);
      dot.setAttribute("r", "2.6");
      dot.setAttribute("fill", "var(--main-color)");
      dot.setAttribute("opacity", "0.65");
      dot.style.pointerEvents = "none";

      const hit = document.createElementNS(svgNS, "circle");
      hit.setAttribute("cx", cx);
      hit.setAttribute("cy", cy);
      hit.setAttribute("r", "9");
      hit.setAttribute("fill", "transparent");
      hit.style.cursor = "crosshair";

      hit.addEventListener("mouseenter", () => {
        dot.setAttribute("r", "4.5");
        dot.setAttribute("opacity", "1");
        tooltip.innerHTML = `
          <div style="color:var(--sub-color);margin-bottom:2px;">${s.sec}s</div>
          <div style="color:var(--main-color)">wpm: ${s.wpm}</div>
          <div style="color:var(--text-color)">raw: ${s.raw}</div>
          ${s.errors ? `<div style="color:var(--error-color)">errors: ${s.errors}</div>` : ""}
        `;
        tooltip.classList.remove("hidden");
        const rect = this.container.getBoundingClientRect();
        const leftPct = (cx / W) * 100;
        tooltip.style.left = `${Math.min(82, Math.max(6, leftPct))}%`;
        tooltip.style.top = `${Math.max(0, (cy / H) * rect.height - 62)}px`;
      });

      hit.addEventListener("mouseleave", () => {
        dot.setAttribute("r", "2.6");
        dot.setAttribute("opacity", "0.65");
        tooltip.classList.add("hidden");
      });

      svg.appendChild(dot);
      svg.appendChild(hit);
    });
  }
}

window.ResultChart = ResultChart;
