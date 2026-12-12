import { Clapperboard } from "lucide-react";
import { resolveAssetUrl } from "../utils/assets";

interface ProblemTypeVideoProps {
  order: number;
  title: string;
}

/** Short Vietnamese lesson video (subtitles burned in) for one problem type. */
export function ProblemTypeVideo({ order, title }: ProblemTypeVideoProps) {
  const id = String(order).padStart(2, "0");
  return (
    <div className="space-y-2.5">
      <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
        <Clapperboard className="w-4 h-4 text-rose-500" />
        Video bài giảng (khoảng 2 phút)
      </h3>
      <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 shadow-sm">
        <video
          key={id}
          className="w-full aspect-video block"
          controls
          playsInline
          preload="metadata"
          poster={resolveAssetUrl(`/videos/dang-${id}.jpg`)}
          title={`Video Dạng ${order}: ${title}`}
        >
          <source src={resolveAssetUrl(`/videos/dang-${id}.mp4`)} type="video/mp4" />
          Trình duyệt chưa hỗ trợ phát video.
        </video>
      </div>
    </div>
  );
}
