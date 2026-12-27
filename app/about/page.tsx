import { PHONE, EMAIL } from "@/lib/store";

export default function About() {
  return (
    <div className="wrap">
      <h1 className="title">من نحن</h1>
      <p>M-TANTNY متجر مغربي للدراجات والسكوترات وسيارات وألعاب الأطفال. تطلب من الموقع أو واتساب، وتخلص عند الاستلام.</p>
      <h2 className="title">اتصل بنا</h2>
      <div className="grid gap-2">
        <a className="btn" href={`https://wa.me/${PHONE}`}>💬 واتساب</a>
        <a className="chip text-center" href={`tel:+${PHONE}`}>📞 اتصل بنا</a>
        <a className="chip text-center" href={`mailto:${EMAIL}`}>✉️ {EMAIL}</a>
      </div>
    </div>
  );
}
