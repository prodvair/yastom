import SliderModal from "../ui/SliderModal";
import { LICENSES } from "../../data/content";

export default function LicenseModal({ start, onClose }) {
  return (
    <SliderModal title="Лицензия" items={LICENSES} start={start} onClose={onClose}
      render={(l) => (
        <div className="m-lic">
          <img src={l.img} alt={l.title} />
          <p>{l.title}</p>
          <a className="btn outline sm" href={l.pdf} download>⬇ Скачать PDF</a>
        </div>
      )} />
  );
}
