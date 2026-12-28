import { saveArticle } from "@/app/admin/actions";
import { ImageInput } from "@/components/image-input";
import { Submit } from "@/components/submit";

export function ArticleForm({ a }: { a?: any }) {
  return (
    <form action={saveArticle} className="mt-2 grid gap-2">
      {a && <input type="hidden" name="id" value={a.id} />}
      <input name="title" placeholder="عنوان المقال" defaultValue={a?.title} required maxLength={150} className="field" />
      <textarea name="body" placeholder="نص المقال" defaultValue={a?.body} required maxLength={10000} rows={8} className="field" />
      <label>صورة المقال (وحدة)<ImageInput /></label>
      <label><input type="checkbox" name="published" defaultChecked={a ? a.published : true} /> منشور للزبناء</label>
      <Submit>{a ? "حفظ" : "إضافة المقال"}</Submit>
      {a && <button name="do" value="delete" formNoValidate className="chip">🗑️ حذف</button>}
    </form>
  );
}
