import { ExternalLink } from "lucide-react";
import PreviewImage from "./PreviewImage";

export default function FilmLink({ entry }) {
  const { demo, source } = entry;
  const { film } = demo;
  return <a className="film-link" href={source.url} target="_blank" rel="noopener noreferrer"
    aria-label={"去" + film.platform + "看" + entry.title + "，" + film.duration}>
    <PreviewImage src={film.poster} alt={demo.title + "原作封面"} />
    <span className="tile-tag">{film.model} · {demo.kind}</span>
    <span className="tile-verb">{film.platform} · {film.duration} <ExternalLink size={15} /></span>
  </a>;
}
