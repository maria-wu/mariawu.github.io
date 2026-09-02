(function (root, factory) {
  const api = factory();

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }

  if (root) {
    root.TassWeightTracker = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const OUNCES_PER_POUND = 16;

  function isCalendarDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }

  function normalizeReadings(rawReadings) {
    if (!Array.isArray(rawReadings)) return [];

    return rawReadings
      .map(function (reading) {
        if (!reading || typeof reading !== 'object') return null;
        const date = String(reading.date || '');
        const totalOunces = Number(reading.total_ounces);
        if (!isCalendarDate(date) || !Number.isInteger(totalOunces) || totalOunces <= 0) {
          return null;
        }
        return { date: date, total_ounces: totalOunces };
      })
      .filter(Boolean)
      .sort(function (a, b) {
        return a.date.localeCompare(b.date);
      });
  }

  function formatWeight(totalOunces) {
    const rounded = Math.round(Number(totalOunces));
    const pounds = Math.floor(rounded / OUNCES_PER_POUND);
    const ounces = rounded % OUNCES_PER_POUND;
    return `${pounds} lb ${ounces} oz`;
  }

  function formatDate(value) {
    const date = String(value || '');
    if (!isCalendarDate(date)) return date;
    return new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
      year: 'numeric',
    }).format(new Date(`${date}T00:00:00Z`));
  }

  function findThresholdCrossing(previousOunces, currentOunces) {
    const previous = Number(previousOunces);
    const current = Number(currentOunces);
    if (!Number.isFinite(previous) || !Number.isFinite(current)) {
      return { crossed: false, direction: null, thresholdPounds: null };
    }

    const direction = current < previous ? 'down' : 'up';
    const previousBand = direction === 'down'
      ? Math.ceil(previous / OUNCES_PER_POUND)
      : Math.floor(previous / OUNCES_PER_POUND);
    const currentBand = direction === 'down'
      ? Math.ceil(current / OUNCES_PER_POUND)
      : Math.floor(current / OUNCES_PER_POUND);
    if (previousBand === currentBand) {
      return { crossed: false, direction: null, thresholdPounds: null };
    }

    return {
      crossed: true,
      direction: direction,
      thresholdPounds: currentBand,
    };
  }

  function buildChartModel(rawReadings, width, height) {
    const readings = normalizeReadings(rawReadings);
    const chartWidth = Number(width) || 700;
    const chartHeight = Number(height) || 320;
    const margin = { top: 24, right: 20, bottom: 44, left: 56 };
    const plotWidth = chartWidth - margin.left - margin.right;
    const plotHeight = chartHeight - margin.top - margin.bottom;
    const weights = readings.map(function (reading) {
      return reading.total_ounces / OUNCES_PER_POUND;
    });
    const rawMin = weights.length ? Math.min.apply(null, weights) : 0;
    const rawMax = weights.length ? Math.max.apply(null, weights) : 1;
    const padding = Math.max(0.25, (rawMax - rawMin) * 0.2);
    const yMin = Math.floor((rawMin - padding) * 4) / 4;
    const yMaxCandidate = Math.ceil((rawMax + padding) * 4) / 4;
    const yMax = yMaxCandidate > yMin ? yMaxCandidate : yMin + 0.5;
    const yRange = yMax - yMin;
    const timestamps = readings.map(function (reading) {
      return Date.parse(`${reading.date}T00:00:00Z`);
    });
    const firstTimestamp = timestamps[0];
    const lastTimestamp = timestamps[timestamps.length - 1];
    const timeRange = lastTimestamp - firstTimestamp;

    const points = readings.map(function (reading, index) {
      const pounds = reading.total_ounces / OUNCES_PER_POUND;
      const x = readings.length === 1 || timeRange === 0
        ? chartWidth / 2
        : margin.left + ((timestamps[index] - firstTimestamp) / timeRange) * plotWidth;
      const y = margin.top + ((yMax - pounds) / yRange) * plotHeight;
      return {
        date: reading.date,
        total_ounces: reading.total_ounces,
        pounds: pounds,
        x: x,
        y: y,
      };
    });

    const ticks = [];
    for (let index = 0; index <= 4; index += 1) {
      const value = yMin + (yRange * index) / 4;
      ticks.push({
        value: value,
        y: margin.top + ((yMax - value) / yRange) * plotHeight,
      });
    }

    return {
      width: chartWidth,
      height: chartHeight,
      margin: margin,
      yMin: yMin,
      yMax: yMax,
      ticks: ticks,
      points: points,
    };
  }

  function celebrationKey(reading) {
    return `tass-weight-confetti:${reading.date}:${reading.total_ounces}`;
  }

  function claimCelebration(storage, key) {
    if (!storage) return false;
    try {
      if (storage.getItem(key)) return false;
      storage.setItem(key, 'seen');
      return true;
    } catch (error) {
      return false;
    }
  }

  function resolveStorage(explicitStorage, windowRef) {
    if (typeof explicitStorage !== 'undefined') return explicitStorage;
    try {
      return windowRef ? windowRef.localStorage : null;
    } catch (error) {
      return null;
    }
  }

  function svgElement(documentRef, name, attributes, text) {
    const element = documentRef.createElementNS(SVG_NS, name);
    Object.keys(attributes || {}).forEach(function (key) {
      element.setAttribute(key, String(attributes[key]));
    });
    if (typeof text === 'string') element.textContent = text;
    return element;
  }

  function renderChart(container, readings) {
    if (!container || !container.ownerDocument) return;
    const documentRef = container.ownerDocument;
    const model = buildChartModel(readings, 700, 320);
    container.replaceChildren();

    if (!model.points.length) {
      const empty = documentRef.createElement('p');
      empty.className = 'tass-chart-empty';
      empty.textContent = 'No weight readings yet.';
      container.appendChild(empty);
      return;
    }

    const svg = svgElement(documentRef, 'svg', {
      class: 'tass-chart-svg',
      viewBox: `0 0 ${model.width} ${model.height}`,
      role: 'img',
      'aria-label': 'Tass weight over time in pounds',
    });

    model.ticks.forEach(function (tick) {
      svg.appendChild(svgElement(documentRef, 'line', {
        class: 'tass-chart-grid',
        x1: model.margin.left,
        x2: model.width - model.margin.right,
        y1: tick.y,
        y2: tick.y,
      }));
      svg.appendChild(svgElement(documentRef, 'text', {
        class: 'tass-chart-axis-label',
        x: model.margin.left - 10,
        y: tick.y + 4,
        'text-anchor': 'end',
      }, `${tick.value.toFixed(1)} lb`));
    });

    if (model.points.length > 1) {
      svg.appendChild(svgElement(documentRef, 'polyline', {
        class: 'tass-chart-line',
        points: model.points.map(function (point) {
          return `${point.x},${point.y}`;
        }).join(' '),
      }));
    }

    model.points.forEach(function (point) {
      const group = svgElement(documentRef, 'g', { class: 'tass-chart-point' });
      const circle = svgElement(documentRef, 'circle', {
        cx: point.x,
        cy: point.y,
        r: 6,
      });
      circle.appendChild(svgElement(documentRef, 'title', {}, `${point.date}: ${formatWeight(point.total_ounces)}`));
      group.appendChild(circle);
      if (model.points.length <= 8) {
        group.appendChild(svgElement(documentRef, 'text', {
          class: 'tass-chart-value',
          x: point.x,
          y: point.y - 13,
          'text-anchor': 'middle',
        }, formatWeight(point.total_ounces)));
      }
      svg.appendChild(group);
    });

    const firstPoint = model.points[0];
    const lastPoint = model.points[model.points.length - 1];
    svg.appendChild(svgElement(documentRef, 'text', {
      class: 'tass-chart-date',
      x: firstPoint.x,
      y: model.height - 12,
      'text-anchor': model.points.length === 1 ? 'middle' : 'start',
    }, firstPoint.date));
    if (model.points.length > 1) {
      svg.appendChild(svgElement(documentRef, 'text', {
        class: 'tass-chart-date',
        x: lastPoint.x,
        y: model.height - 12,
        'text-anchor': 'end',
      }, lastPoint.date));
    }

    container.appendChild(svg);
  }

  function launchConfetti(documentRef) {
    const windowRef = documentRef.defaultView;
    if (windowRef && windowRef.matchMedia && windowRef.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const layer = documentRef.createElement('div');
    layer.className = 'tass-confetti-layer';
    layer.setAttribute('aria-hidden', 'true');
    const colors = ['#f2b84b', '#ef6f6c', '#6fb1a0', '#8d7cc2', '#4e90a4'];

    for (let index = 0; index < 80; index += 1) {
      const piece = documentRef.createElement('span');
      piece.className = 'tass-confetti-piece';
      piece.style.setProperty('--left', `${Math.random() * 100}vw`);
      piece.style.setProperty('--delay', `${Math.random() * 0.7}s`);
      piece.style.setProperty('--duration', `${2.3 + Math.random() * 1.8}s`);
      piece.style.setProperty('--drift', `${-90 + Math.random() * 180}px`);
      piece.style.backgroundColor = colors[index % colors.length];
      layer.appendChild(piece);
    }

    documentRef.body.appendChild(layer);
    const remove = function () { layer.remove(); };
    if (windowRef) windowRef.setTimeout(remove, 5000);
  }

  function init(options) {
    const settings = options || {};
    const documentRef = settings.document || (typeof document !== 'undefined' ? document : null);
    if (!documentRef) return;

    const dataElement = documentRef.getElementById(settings.dataId || 'tass-weight-data');
    const chartElement = documentRef.getElementById(settings.chartId || 'tass-weight-chart');
    if (!dataElement || !chartElement) return;

    let rawReadings = [];
    try {
      rawReadings = JSON.parse(dataElement.textContent || '[]');
    } catch (error) {
      chartElement.textContent = 'Weight data could not be loaded.';
      return;
    }

    const readings = normalizeReadings(rawReadings);
    renderChart(chartElement, readings);
    if (!readings.length) return;

    const latest = readings[readings.length - 1];
    const latestWeight = documentRef.getElementById(settings.latestWeightId || 'tass-latest-weight');
    const latestDate = documentRef.getElementById(settings.latestDateId || 'tass-latest-date');
    if (latestWeight) latestWeight.textContent = formatWeight(latest.total_ounces);
    if (latestDate) {
      latestDate.dateTime = latest.date;
      latestDate.textContent = formatDate(latest.date);
    }

    if (readings.length < 2) return;
    const previous = readings[readings.length - 2];
    const crossing = findThresholdCrossing(previous.total_ounces, latest.total_ounces);
    if (!crossing.crossed) return;

    const thresholdMessage = documentRef.getElementById(settings.thresholdMessageId || 'tass-threshold-message');
    if (thresholdMessage) {
      thresholdMessage.hidden = false;
      thresholdMessage.textContent = `Whole-pound threshold crossed: ${crossing.thresholdPounds} lb!`;
    }

    const windowRef = documentRef.defaultView;
    const storage = resolveStorage(settings.storage, windowRef);
    const key = celebrationKey(latest);
    if (!claimCelebration(storage, key)) return;
    launchConfetti(documentRef);
  }

  return {
    buildChartModel: buildChartModel,
    celebrationKey: celebrationKey,
    claimCelebration: claimCelebration,
    findThresholdCrossing: findThresholdCrossing,
    formatDate: formatDate,
    formatWeight: formatWeight,
    init: init,
    normalizeReadings: normalizeReadings,
    renderChart: renderChart,
    resolveStorage: resolveStorage,
  };
});
