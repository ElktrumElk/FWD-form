import { buildCourseSchema } from "@/lib/seo/course-schema";

export function StructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(buildCourseSchema()),
      }}
    />
  );
}
