
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FiArrowLeft,
  FiCheck,
  FiEdit2,
  FiFileText,
  FiImage,
  FiPlus,
  FiSearch,
  FiSend,
  FiTrash2,
  FiUpload,
  FiX,
  FiCpu,
} from "react-icons/fi";
import {
  createContentSlug,
  getContentItems,
  saveContentItems,
} from "../services/contentService";

const emptyForm = {
  title: "",
  category: "Announcement",
  excerpt: "",
  body: "",
  imageUrl: "",
  status: "draft",
  seoTitle: "",
  seoDescription: "",
  seoKeywords: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-50";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

function ContentStudio() {
  const navigate = useNavigate();

  const [items, setItems] = useState(getContentItems);
  const [activeFilter, setActiveFilter] = useState("All content");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [showEditor, setShowEditor] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);

  // Gemini AI states
  const [aiTopic, setAiTopic] = useState("");
  const [aiBusy, setAiBusy] = useState(false);

  // SEO analyzer state
  const [seoBusy, setSeoBusy] = useState(false);
  const [seoAnalysis, setSeoAnalysis] = useState(null);

  const persist = (nextItems) => {
    setItems(nextItems);
    saveContentItems(nextItems);
  };

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        const matchesFilter =
          activeFilter === "All content" ||
          item.status === activeFilter.toLowerCase();

        const term = search.trim().toLowerCase();

        const matchesSearch =
          !term ||
          `${item.title} ${item.category} ${item.excerpt}`
            .toLowerCase()
            .includes(term);

        return matchesFilter && matchesSearch;
      }),
    [items, activeFilter, search]
  );

  const publishedCount = items.filter(
    (item) => item.status === "published"
  ).length;

  const draftCount = items.filter(
    (item) => item.status === "draft"
  ).length;

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm);
    setAiTopic("");
    setSeoAnalysis(null);
    setShowEditor(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({ ...emptyForm, ...item });
    setAiTopic("");
    setSeoAnalysis(null);
    setShowEditor(true);
  };

  const closeEditor = () => {
    setShowEditor(false);
    setShowPreview(false);
    setEditingId(null);
    setForm(emptyForm);
    setAiTopic("");
    setSeoAnalysis(null);
  };

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  // Generate structured content using Google Gemini
  const handleGenerateAI = async () => {
    if (!aiTopic.trim()) {
      toast.error("Please enter a topic first.");
      return;
    }

    setAiBusy(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/generate-content",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            topic: aiTopic.trim(),
            category: form.category,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "AI content generation failed."
        );
      }

      const generated = data.content;

      if (
        !generated ||
        typeof generated !== "object" ||
        !generated.title ||
        !generated.article
      ) {
        throw new Error(
          "Invalid content received from Gemini."
        );
      }

      // Automatically populate all content fields
      setSeoAnalysis(null);
      setForm((current) => ({
        ...current,
        title: generated.title || "",
        excerpt: generated.excerpt || "",
        body: generated.article || "",
        seoTitle: generated.seo_title || "",
        seoDescription: generated.seo_description || "",
        seoKeywords: Array.isArray(generated.keywords)
          ? generated.keywords.join(", ")
          : "",
      }));

      toast.success("AI content generated successfully!");
    } catch (error) {
      console.error("AI generation error:", error);

      toast.error(
        error.message || "Unable to generate content."
      );
    } finally {
      setAiBusy(false);
    }
  };

  // Analyze the current content using the Flask + Gemini SEO endpoint
  const handleAnalyzeSEO = async () => {
    if (!form.title.trim() || !form.body.trim()) {
      toast.error("Add a content title and article before running SEO analysis.");
      return;
    }

    setSeoBusy(true);
    setSeoAnalysis(null);

    try {
      const response = await fetch("http://127.0.0.1:5000/api/analyze-seo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: form.seoTitle.trim() || form.title.trim(),
          article: form.body.trim(),
          keywords: form.seoKeywords.trim(),
          meta_description:
            form.seoDescription.trim() || form.excerpt.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "SEO analysis failed.");
      }

      if (!data.analysis || typeof data.analysis !== "object") {
        throw new Error("Invalid SEO analysis received.");
      }

      setSeoAnalysis(data.analysis);
      toast.success("SEO analysis completed.");
    } catch (error) {
      console.error("SEO analysis error:", error);
      toast.error(error.message || "Unable to analyze SEO.");
    } finally {
      setSeoBusy(false);
    }
  };

  // Featured image upload
  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      toast.error(
        "Please use an image smaller than 1 MB."
      );
      event.target.value = "";
      return;
    }

    setImageBusy(true);

    const reader = new FileReader();

    reader.onload = () => {
      updateField("imageUrl", String(reader.result || ""));
      setImageBusy(false);
      toast.success("Image added to this content item.");
    };

    reader.onerror = () => {
      setImageBusy(false);
      toast.error("Unable to read this image.");
    };

    reader.readAsDataURL(file);
  };

  // Save content
  const handleSave = (publish = false) => {
    if (
      !form.title.trim() ||
      !form.excerpt.trim() ||
      !form.body.trim()
    ) {
      toast.error(
        "Add a title, short description and content before saving."
      );
      return;
    }

    const now = new Date().toISOString();

    const existing = items.find(
      (item) => item.id === editingId
    );

    const nextItem = {
      ...form,
      id: editingId || `content-${Date.now()}`,
      slug: createContentSlug(form.title),
      status: publish ? "published" : form.status,
      seoTitle: form.seoTitle.trim() || form.title.trim(),
      seoDescription:
        form.seoDescription.trim() || form.excerpt.trim(),
      seoKeywords: form.seoKeywords.trim(),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    const nextItems = existing
      ? items.map((item) =>
          item.id === editingId ? nextItem : item
        )
      : [nextItem, ...items];

    persist(nextItems);
    closeEditor();

    toast.success(
      publish
        ? "Content published successfully."
        : "Content saved successfully."
    );
  };

  // Delete content
  const handleDelete = (item) => {
    if (
      !window.confirm(
        `Delete "${item.title}"? This cannot be undone.`
      )
    ) {
      return;
    }

    persist(
      items.filter((entry) => entry.id !== item.id)
    );

    toast.success("Content deleted.");
  };

  // Publish or unpublish content
  const togglePublish = (item) => {
    const nextStatus =
      item.status === "published" ? "draft" : "published";

    persist(
      items.map((entry) =>
        entry.id === item.id
          ? {
              ...entry,
              status: nextStatus,
              updatedAt: new Date().toISOString(),
            }
          : entry
      )
    );

    toast.success(
      nextStatus === "published"
        ? "Content published."
        : "Content moved to drafts."
    );
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/restaurant/dashboard")}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50"
              aria-label="Back to dashboard"
            >
              <FiArrowLeft />
            </button>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-orange-500">
                FoodieHub workspace
              </p>
              <h1 className="text-lg font-bold sm:text-xl">
                Content Studio
              </h1>
            </div>
          </div>

          <button
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
          >
            <FiPlus />
            <span className="hidden sm:inline">
              Create content
            </span>
            <span className="sm:hidden">Create</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page introduction */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Manage website updates and digital assets
            </p>

            <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Your content, organized.
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Create announcements, manage descriptions and
              control what appears in the FoodieHub customer
              experience.
            </p>
          </div>

          <div className="rounded-xl border border-orange-100 bg-orange-50 px-4 py-3 text-xs text-orange-800">
            <span className="font-bold">Prototype storage:</span>{" "}
            content is saved in this browser using Local Storage.
          </div>
        </div>

        {/* Statistics */}
        <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Total content"
            value={items.length}
            detail="All content items"
            icon={<FiFileText />}
          />

          <StatCard
            label="Published"
            value={publishedCount}
            detail="Visible to customers"
            icon={<FiCheck />}
            accent="green"
          />

          <StatCard
            label="Drafts"
            value={draftCount}
            detail="Not yet published"
            icon={<FiEdit2 />}
            accent="amber"
          />
        </section>

        {/* Content list */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex flex-wrap gap-2">
              {["All content", "Published", "Draft"].map(
                (filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                      activeFilter === filter
                        ? "bg-orange-50 text-orange-700"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                    }`}
                  >
                    {filter}
                  </button>
                )
              )}
            </div>

            <div className="relative w-full sm:max-w-xs">
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search content..."
                className={`${inputClass} pl-9`}
              />
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-2xl text-orange-500">
                <FiFileText />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                No content found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Create a new item or change your search filters.
              </p>

              <button
                onClick={openNew}
                className="mt-5 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
              >
                Create your first item
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="h-20 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-28">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-2xl text-slate-300">
                        <FiImage />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900">
                        {item.title}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${
                          item.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                      {item.excerpt}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {item.category} · Updated{" "}
                      {new Date(
                        item.updatedAt
                      ).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <button
                      onClick={() => togglePublish(item)}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
                    >
                      {item.status === "published"
                        ? "Unpublish"
                        : "Publish"}
                    </button>

                    <button
                      onClick={() => openEdit(item)}
                      className="rounded-lg border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
                      aria-label={`Edit ${item.title}`}
                    >
                      <FiEdit2 />
                    </button>

                    <button
                      onClick={() => handleDelete(item)}
                      className="rounded-lg border border-slate-200 p-2.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      aria-label={`Delete ${item.title}`}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <p className="mt-4 text-xs leading-5 text-slate-400">
          This is a frontend portfolio prototype. Authentication
          roles and content are stored locally; a production CMS
          would require a secured backend, database, media storage
          and permission checks.
        </p>
      </main>

      {/* Create / Edit Content Modal */}
      {showEditor && (
        <div
          className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-slate-950/40 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="editor-title"
        >
          <div className="my-auto w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-orange-500">
                  Content editor
                </p>

                <h2
                  id="editor-title"
                  className="mt-1 text-xl font-bold"
                >
                  {editingId ? "Edit content" : "Create content"}
                </h2>
              </div>

              <button
                onClick={closeEditor}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close editor"
              >
                <FiX />
              </button>
            </div>

            <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_280px]">
              <div className="space-y-4">
                {/* Gemini AI Generator */}
                <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-white">
                      <FiCpu />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-orange-950">
                        AI Content Generator
                      </h3>
                      <p className="text-xs text-orange-700">
                        Powered by Google Gemini
                      </p>
                    </div>
                  </div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    What content should AI generate?
                  </label>

                  <input
                    value={aiTopic}
                    onChange={(event) =>
                      setAiTopic(event.target.value)
                    }
                    placeholder="e.g. 5 healthy breakfast ideas"
                    className={inputClass}
                    disabled={aiBusy}
                  />

                  <button
                    type="button"
                    onClick={handleGenerateAI}
                    disabled={aiBusy}
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <FiCpu />
                    {aiBusy
                      ? "Generating content..."
                      : "Generate with AI"}
                  </button>

                  <p className="mt-2 text-xs leading-5 text-orange-800">
                    AI will generate your title, excerpt, article,
                    SEO title, SEO description and keywords.
                    Review everything before publishing.
                  </p>
                </div>

                {/* Title */}
                <label className="block">
                  <span className={labelClass}>
                    Content title *
                  </span>

                  <input
                    value={form.title}
                    onChange={(e) =>
                      updateField("title", e.target.value)
                    }
                    placeholder="e.g. New weekend offers are here"
                    className={inputClass}
                  />
                </label>

                {/* Excerpt */}
                <label className="block">
                  <span className={labelClass}>
                    Short description *
                  </span>

                  <textarea
                    value={form.excerpt}
                    onChange={(e) =>
                      updateField("excerpt", e.target.value)
                    }
                    rows={2}
                    maxLength={180}
                    placeholder="A short summary for customers..."
                    className={inputClass}
                  />

                  <span className="mt-1 block text-right text-xs text-slate-400">
                    {form.excerpt.length}/180
                  </span>
                </label>

                {/* Article */}
                <label className="block">
                  <span className={labelClass}>
                    Content body *
                  </span>

                  <textarea
                    value={form.body}
                    onChange={(e) =>
                      updateField("body", e.target.value)
                    }
                    rows={7}
                    placeholder="Write the full announcement or website content..."
                    className={inputClass}
                  />
                </label>

                {/* Category and Status */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className={labelClass}>Category</span>

                    <select
                      value={form.category}
                      onChange={(e) =>
                        updateField("category", e.target.value)
                      }
                      className={inputClass}
                    >
                      <option>Announcement</option>
                      <option>Promotion</option>
                      <option>Restaurant news</option>
                      <option>Food guide</option>
                      <option>Policy update</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className={labelClass}>Status</span>

                    <select
                      value={form.status}
                      onChange={(e) =>
                        updateField("status", e.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </label>
                </div>

                {/* SEO Metadata */}
                <div className="border-t border-slate-100 pt-4">
                  <h3 className="mb-3 text-sm font-bold text-slate-800">
                    SEO metadata
                  </h3>

                  <label className="mb-3 block">
                    <span className={labelClass}>SEO title</span>

                    <input
                      value={form.seoTitle}
                      onChange={(e) =>
                        updateField("seoTitle", e.target.value)
                      }
                      maxLength={70}
                      placeholder="Search result title"
                      className={inputClass}
                    />

                    <span className="mt-1 block text-right text-xs text-slate-400">
                      {form.seoTitle.length}/70
                    </span>
                  </label>

                  <label className="mb-3 block">
                    <span className={labelClass}>
                      SEO description
                    </span>

                    <textarea
                      value={form.seoDescription}
                      onChange={(e) =>
                        updateField(
                          "seoDescription",
                          e.target.value
                        )
                      }
                      maxLength={160}
                      rows={2}
                      placeholder="Short search engine description"
                      className={inputClass}
                    />

                    <span className="mt-1 block text-right text-xs text-slate-400">
                      {form.seoDescription.length}/160
                    </span>
                  </label>

                  <label className="block">
                    <span className={labelClass}>
                      SEO keywords
                    </span>

                    <textarea
                      value={form.seoKeywords}
                      onChange={(e) =>
                        updateField("seoKeywords", e.target.value)
                      }
                      rows={2}
                      placeholder="healthy breakfast, easy recipes, nutritious food..."
                      className={inputClass}
                    />

                    <span className="mt-1 block text-xs text-slate-400">
                      Separate keywords using commas.
                    </span>
                  </label>
                </div>

                {/* Simple AI SEO Analyzer */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">
                        AI SEO Analyzer
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Check your title, description, keywords and article quality.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleAnalyzeSEO}
                      disabled={seoBusy}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <FiCpu />
                      {seoBusy ? "Analyzing..." : "Analyze SEO"}
                    </button>
                  </div>

                  {seoAnalysis && (
                    <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
                      <div className="flex flex-col gap-3 rounded-xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Overall SEO score
                          </p>
                          <p className="mt-1 text-3xl font-extrabold text-slate-900">
                            {seoAnalysis.overall_score}/100
                          </p>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200 sm:max-w-xs">
                          <div
                            className="h-full rounded-full bg-orange-500"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(0, Number(seoAnalysis.overall_score) || 0)
                              )}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {[
                          ["Title", seoAnalysis.title_score],
                          ["Description", seoAnalysis.description_score],
                          ["Keywords", seoAnalysis.keyword_score],
                          ["Readability", seoAnalysis.readability_score],
                        ].map(([label, score]) => (
                          <div
                            key={label}
                            className="rounded-xl border border-slate-200 p-3"
                          >
                            <p className="text-xs text-slate-500">{label}</p>
                            <p className="mt-1 text-lg font-bold text-slate-800">
                              {score}/100
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <h4 className="mb-2 text-sm font-bold text-emerald-700">
                            Strengths
                          </h4>
                          <ul className="space-y-1.5 text-sm text-slate-600">
                            {(seoAnalysis.strengths || []).map((item, index) => (
                              <li key={index} className="flex gap-2">
                                <FiCheck className="mt-1 shrink-0 text-emerald-600" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="mb-2 text-sm font-bold text-amber-700">
                            Issues
                          </h4>
                          <ul className="space-y-1.5 text-sm text-slate-600">
                            {(seoAnalysis.issues || []).map((item, index) => (
                              <li key={index} className="flex gap-2">
                                <span className="mt-0.5 text-amber-600">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div>
                        <h4 className="mb-2 text-sm font-bold text-slate-800">
                          Recommendations
                        </h4>
                        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-600">
                          {(seoAnalysis.recommendations || []).map((item, index) => (
                            <li key={index}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-orange-100 bg-orange-50 p-4">
                        <h4 className="text-sm font-bold text-orange-900">
                          Suggested SEO updates
                        </h4>
                        <p className="mt-3 text-xs font-semibold text-orange-800">
                          Suggested title
                        </p>
                        <p className="mt-1 text-sm text-slate-700">
                          {seoAnalysis.optimized_title}
                        </p>
                        <p className="mt-3 text-xs font-semibold text-orange-800">
                          Suggested meta description
                        </p>
                        <p className="mt-1 text-sm text-slate-700">
                          {seoAnalysis.meta_description}
                        </p>
                        <p className="mt-3 text-xs font-semibold text-orange-800">
                          Suggested keywords
                        </p>
                        <p className="mt-1 text-sm text-slate-700">
                          {(seoAnalysis.suggested_keywords || []).join(", ")}
                        </p>
                        <p className="mt-3 text-xs text-orange-800">
                          Suggestions are guidance, not a guarantee of search rankings.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Sidebar */}
              <aside className="space-y-4">
                <div>
                  <span className={labelClass}>
                    Featured image
                  </span>

                  <div className="overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
                    {form.imageUrl ? (
                      <img
                        src={form.imageUrl}
                        alt="Content preview"
                        className="h-40 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-40 flex-col items-center justify-center gap-2 text-slate-400">
                        <FiImage className="text-3xl" />
                        <span className="text-xs">
                          No image selected
                        </span>
                      </div>
                    )}

                    <div className="p-3">
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                        <FiUpload />
                        {imageBusy
                          ? "Reading image..."
                          : "Upload image"}

                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                          disabled={imageBusy}
                        />
                      </label>

                      {form.imageUrl && (
                        <button
                          onClick={() =>
                            updateField("imageUrl", "")
                          }
                          className="mt-2 w-full text-xs font-semibold text-red-500 hover:text-red-600"
                        >
                          Remove image
                        </button>
                      )}

                      <p className="mt-2 text-[11px] leading-4 text-slate-400">
                        Upload JPG, PNG or WebP up to 1 MB.
                        You can also paste an image URL below.
                      </p>
                    </div>
                  </div>

                  <input
                    value={
                      form.imageUrl.startsWith("data:")
                        ? "Uploaded image"
                        : form.imageUrl
                    }
                    onChange={(e) =>
                      updateField("imageUrl", e.target.value)
                    }
                    disabled={form.imageUrl.startsWith("data:")}
                    placeholder="https://image-url.com/photo.jpg"
                    className={`${inputClass} mt-2`}
                  />
                </div>

                {/* Publishing Checklist */}
                <div className="rounded-xl bg-orange-50 p-4">
                  <p className="text-sm font-bold text-orange-900">
                    Publishing checklist
                  </p>

                  <ul className="mt-3 space-y-2 text-xs text-orange-800">
                    <li className="flex gap-2">
                      <FiCheck className="mt-0.5 shrink-0" />
                      Clear, descriptive title
                    </li>

                    <li className="flex gap-2">
                      <FiCheck className="mt-0.5 shrink-0" />
                      Short customer-friendly summary
                    </li>

                    <li className="flex gap-2">
                      <FiCheck className="mt-0.5 shrink-0" />
                      Relevant image and metadata
                    </li>

                    <li className="flex gap-2">
                      <FiCheck className="mt-0.5 shrink-0" />
                      SEO keywords added
                    </li>
                  </ul>
                </div>
              </aside>
            </div>

            {/* Editor Footer */}
            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
              <button
                onClick={closeEditor}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>

              <button
                onClick={() => setShowPreview(true)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Preview
              </button>

              <button
                onClick={() => handleSave(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Save as{" "}
                {form.status === "published"
                  ? "published"
                  : "draft"}
              </button>

              <button
                onClick={() => handleSave(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
              >
                <FiSend />
                Publish now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content Preview */}
      {showPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-title"
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-orange-500">
                  Customer view
                </p>

                <h2
                  id="preview-title"
                  className="font-bold text-slate-900"
                >
                  Content preview
                </h2>
              </div>

              <button
                onClick={() => setShowPreview(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close preview"
              >
                <FiX />
              </button>
            </div>

            {form.imageUrl && (
              <img
                src={form.imageUrl}
                alt="Content preview"
                className="h-56 w-full object-cover"
              />
            )}

            <div className="p-6 sm:p-8">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-500">
                {form.category || "Category"}
              </span>

              <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
                {form.title || "Your content title"}
              </h3>

              <p className="mt-3 text-sm font-medium leading-6 text-slate-500">
                {form.excerpt ||
                  "Your short description will appear here."}
              </p>

              <div className="my-6 border-t border-slate-100" />

              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                {form.body ||
                  "Your full content will appear here."}
              </p>
            </div>

            <div className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-right">
              <button
                onClick={() => setShowPreview(false)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Back to editor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Statistics Card
function StatCard({
  label,
  value,
  detail,
  icon,
  accent = "orange",
}) {
  const colors = {
    orange: "bg-orange-50 text-orange-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">
          {label}
        </span>

        <span
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors[accent]}`}
        >
          {icon}
        </span>
      </div>

      <p className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {detail}
      </p>
    </div>
  );
}

export default ContentStudio;
