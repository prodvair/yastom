import SliderModal from "../ui/SliderModal";
import { DOCTORS } from "../../data/content";

export default function DoctorModal({ start, onClose, onBook }) {
  return (
    <SliderModal title="Наши врачи" items={DOCTORS} start={start} onClose={onClose}
      render={(d) => (
        <div className="m-doc">
          <img src={d.photo} alt={d.name} />
          <div>
            <h4>{d.name}</h4>
            <p className="role">{d.role}</p>
            <p><b>{d.exp}</b></p>
            <button className="btn dark-bg" onClick={() => onBook(d.name)}>Записаться на приём</button>
          </div>
        </div>
      )} />
  );
}
