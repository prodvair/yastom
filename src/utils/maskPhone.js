export const maskPhone = (v) => {
  let d = v.replace(/\D/g, "");
  if (d.startsWith("7") || d.startsWith("8")) d = d.slice(1);
  d = d.slice(0, 10);
  let r = "+7";
  if (d.length) r += " (" + d.slice(0, 3);
  if (d.length >= 3) r += ")";
  if (d.length > 3) r += " " + d.slice(3, 6);
  if (d.length > 6) r += "-" + d.slice(6, 8);
  if (d.length > 8) r += "-" + d.slice(8, 10);
  return r;
};
