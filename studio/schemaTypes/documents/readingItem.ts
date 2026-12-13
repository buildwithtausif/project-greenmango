import { defineType, defineField } from "sanity";

export const readingItem = defineType({
  name: "readingItem",
  title: "Reading / Bookshelf",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Book / Paper Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "author",
      title: "Author",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "status",
      title: "Reading Status",
      type: "string",
      options: {
        list: [
          { title: "Currently Reading", value: "reading" },
          { title: "Finished", value: "finished" },
        ],
        layout: "radio",
      },
      initialValue: "reading",
    }),
    defineField({
      name: "note",
      title: "Short Margin Note",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "url",
      title: "Link / Notes URL (Optional)",
      type: "url",
      validation: (Rule) =>
        Rule.uri({
          allowRelative: true,
          scheme: ["http", "https"],
        }),
    }),
    defineField({
      name: "order",
      title: "Sort Order",
      type: "number",
      initialValue: 1,
    }),
  ],
  preview: {
    select: { title: "title", author: "author", status: "status" },
    prepare({ title, author, status }) {
      return {
        title,
        subtitle: `${status === "reading" ? "Reading" : "Finished"} • ${author || ""}`,
      };
    },
  },
});
