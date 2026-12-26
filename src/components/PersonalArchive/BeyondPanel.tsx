import { Feather, FileEdit } from 'lucide-react';
import { BEYOND_THE_CODE_EXHIBITS } from '../../data/personalArchive';

export function BeyondPanel() {
  return (
    <div className="space-y-5">
      <div className="border-l-2 border-[#E88745] bg-[#151e27] px-4 py-3">
        <p className="font-mono text-[10px] tracking-[0.18em] text-[#E88745] uppercase">
          Cedar Alcove · Quiet Reflective Space
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[#D9C9A9]/90">
          Beyond repositories and backend APIs, this alcove holds verified community pursuits alongside transparent open slots for future personal notes — never invented hobbies or fictional stories.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {BEYOND_THE_CODE_EXHIBITS.map((item) => (
          <article
            key={item.id}
            className={`flex flex-col justify-between border p-4 ${
              item.isEditablePlaceholder
                ? 'border-dashed border-[#3b4e63] bg-[#111922]'
                : 'border-[#E88745]/55 bg-[#19232d]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase">
                <span className="inline-flex items-center gap-1 text-[#E88745]">
                  {item.isEditablePlaceholder ? (
                    <FileEdit className="h-3 w-3" />
                  ) : (
                    <Feather className="h-3 w-3" />
                  )}
                  Note {item.index}
                </span>
                <span className="text-[#8d9baa]">{item.category}</span>
              </div>

              <h3 className="font-display mt-2.5 text-base font-bold text-[#f3ebdb]">
                {item.title}
              </h3>

              <p
                className={`mt-2 text-xs leading-relaxed ${
                  item.isEditablePlaceholder
                    ? 'italic text-[#8d9baa]'
                    : 'text-[#D9C9A9]/90'
                }`}
              >
                {item.description}
              </p>

              {item.personalNote && (
                <p className="mt-3 border-t border-[#273747] pt-3 text-xs leading-relaxed text-[#f0c794]">
                  {item.personalNote}
                </p>
              )}
            </div>

            {item.sourcePathNote && (
              <p className="mt-4 border-t border-[#273747] pt-2.5 font-mono text-[9px] text-[#6d7e8f]">
                Editable in {item.sourcePathNote}
              </p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
