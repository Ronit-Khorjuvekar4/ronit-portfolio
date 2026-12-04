// RONIT — Concept D · Technology Explorer panel for the active service.
// Highlights mapped tools with a lime rail, 8px square marker, high-contrast label, and screen-reader status.
import type { TechnologyItem } from '@/content/services';

export interface TechnologyExplorerProps {
  id?: string;
  activeServiceTitle: string;
  activeToolIndices: readonly number[];
  items: readonly TechnologyItem[];
  onToolRef: (index: number, el: HTMLLIElement | null) => void;
}

export function TechnologyExplorer({
  id = 'svc-tools-panel',
  activeServiceTitle,
  activeToolIndices,
  items,
  onToolRef,
}: TechnologyExplorerProps) {
  return (
    <aside id={id} className="tools" aria-labelledby="tools-h">
      <div className="tools__head">
        <span id="tools-h" className="label subtle">
          Core stack for
        </span>
        <strong aria-live="polite" data-svc-active>
          {activeServiceTitle}
        </strong>
      </div>
      <ul>
        {items.map((tool, index) => {
          const isActive = activeToolIndices.includes(index);
          return (
            <li
              key={tool.name}
              ref={(el) => onToolRef(index, el)}
              className={`tool${isActive ? ' is-on' : ''}`}
              data-tool={index}
            >
              <span className="tool__name">
                <i aria-hidden="true" />
                {tool.name}
                {isActive ? <span className="sr"> (highlighted for selected discipline)</span> : null}
              </span>
              <span className="tool__desc">{tool.desc}</span>
            </li>
          );
        })}
      </ul>
      <p className="tools__note">Representative stack — every build uses the architecture best suited to the problem.</p>
    </aside>
  );
}
