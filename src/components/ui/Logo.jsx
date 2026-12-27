import mark from "../../assets/logo-mark.svg";
import text from "../../assets/logo-text.svg";

export default function Logo() {
  return (
    <a href="#top" className="logo" aria-label="ЯР Стоматология — на главную">
      <img className="logo-mark" src={mark} alt="" width="64" height="34" />
      <img className="logo-text" src={text} alt="" width="275" height="14" />
    </a>
  );
}
