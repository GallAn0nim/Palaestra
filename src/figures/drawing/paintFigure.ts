import type { FigureDrawing } from './drawFigure';

/** Shows another moment in a picture rendered by `FigureView`. React renders it once and is not asked again. */
export function paintFigure(svg: SVGSVGElement, { shadow, parts }: FigureDrawing) {
  const paths = new Map([['shadow', shadow]]);

  for (const { name, outline, joints, fills, details } of parts) {
    paths.set(name, outline);

    for (const joint of joints) {
      paths.set(`${name} joint ${joint.clippedTo}`, joint.path);
    }

    for (const layer of [...fills, ...details]) {
      paths.set(`${name} ${layer.name}`, layer.path);
    }
  }

  for (const path of svg.querySelectorAll<SVGPathElement>('[data-path]')) {
    path.setAttribute('d', paths.get(path.dataset.path ?? '') ?? '');
  }

  const shades = new Map<string, number>(parts.map(({ name, shade }) => [name, shade]));
  const depths = new Map<string, number>(parts.map(({ name, depth }) => [name, depth]));
  const groups = [...svg.querySelectorAll<SVGGElement>('[data-part]')];
  const getDepth = (group: SVGGElement) => depths.get(group.dataset.part ?? '') ?? 0;
  const sorted = groups.toSorted((a, b) => getDepth(a) - getDepth(b));

  for (const group of groups) {
    group.style.setProperty('--shade', String(shades.get(group.dataset.part ?? '') ?? 0));
  }

  if (sorted.some((group, index) => group !== groups[index])) {
    svg.querySelector('[data-parts]')?.append(...sorted);
  }
}
