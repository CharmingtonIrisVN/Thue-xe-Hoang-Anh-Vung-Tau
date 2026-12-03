import React, { useState, useMemo } from 'react';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { NewsArticle, ActiveTab } from '../types/rental';
import { INITIAL_NEWS_ARTICLES } from '../data/initialData';
import {
  BookOpen,
  Calendar,
  Clock,
  User,
  Tag,
  ArrowRight,
  Share2,
  Bookmark,
  ChevronRight,
  Bike,
  Sparkles,
  Search,
  CheckCircle2
} from 'lucide-react';

interface NewsPageProps {
  onNavigate: (tab: ActiveTab) => void;
  onOpenBookingModal: () => void;
}

export const NewsPage: React.FC<NewsPageProps> = ({
  onNavigate,
  onOpenBookingModal
}) => {
  const [articles] = useState<NewsArticle[]>(INITIAL_NEWS_ARTICLES);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);

  const categories = [
    { id: 'all', label: 'Tất cả bài viết' },
    { id: 'tips', label: 'Kinh nghiệm thuê xe' },
    { id: 'travel', label: 'Du lịch Vũng Tàu' },
    { id: 'guide', label: 'Hướng dẫn sử dụng xe' },
    { id: 'hoang_anh', label: 'Tin tức Hoàng Anh' },
    { id: 'promo', label: 'Ưu đãi & Sự kiện' }
  ];

  const filteredArticles = useMemo(() => {
    return articles.filter((art) => {
      if (selectedCategory !== 'all' && art.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = art.title.toLowerCase().includes(q);
        const matchSummary = art.summary.toLowerCase().includes(q);
        const matchTag = art.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchTitle && !matchSummary && !matchTag) return false;
      }
      return true;
    });
  }, [articles, selectedCategory, searchQuery]);

  const relatedArticles = useMemo(() => {
    if (!activeArticle) return [];
    return articles.filter((a) => a.id !== activeArticle.id).slice(0, 3);
  }, [articles, activeArticle]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2C2C]">
      {/* 13.1. Banner */}
      <PageHeaderBanner
        badge="Cẩm Nang Du Lịch & Kinh Nghiệm Phượt"
        title="CẨM NANG KHÁM PHÁ VŨNG TÀU"
        highlightText="HOÀNG ANH"
        description="Thông tin hữu ích, kinh nghiệm thuê xe và những địa điểm hấp dẫn trong hành trình của bạn. Hướng dẫn chi tiết đường đi, mẹo chụp ảnh và ẩm thực phố biển."
        breadcrumbItems={[
          { label: 'Tin tức & Cẩm nang', tab: activeArticle ? 'tin-tuc' : undefined },
          ...(activeArticle ? [{ label: activeArticle.title }] : [])
        ]}
        onNavigate={() => {
          setActiveArticle(null);
          onNavigate('tin-tuc');
        }}
        primaryAction={{
          label: 'ĐẶT XE VI VU NGAY',
          onClick: onOpenBookingModal,
          icon: <Bike className="w-4 h-4" />
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 -mt-6 relative z-20">
        {!activeArticle ? (
          /* =========================================================
             DANH SÁCH BÀI VIẾT (LIST VIEW)
             ========================================================= */
          <div className="space-y-8">
            {/* Filter Tabs & Search Bar */}
            <div className="bg-white border border-[#E8DDD3] rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-[#6A1B1A] text-white shadow-sm'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Tìm bài viết, địa điểm du lịch..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            {/* Articles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((art) => (
                <article
                  key={art.id}
                  onClick={() => {
                    setActiveArticle(art);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="card-luxury overflow-hidden flex flex-col justify-between group cursor-pointer"
                >
                  <div>
                    {/* Cover image */}
                    <div className="relative h-48 overflow-hidden bg-gray-100">
                      <img
                        src={art.coverImage}
                        alt={art.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#6A1B1A] text-[#F6DD86] uppercase tracking-wider shadow">
                        {art.categoryLabel}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 space-y-2.5">
                      <div className="flex items-center gap-3 text-[11px] text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-[#D4AF37]" />
                          <span>{art.publishDate}</span>
                        </span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#D4AF37]" />
                          <span>{art.readTime}</span>
                        </span>
                      </div>

                      <h3 className="font-serif font-bold text-base sm:text-lg text-[#2C2C2C] group-hover:text-[#6A1B1A] transition-colors leading-snug line-clamp-2">
                        {art.title}
                      </h3>

                      <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed">
                        {art.summary}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {art.tags.slice(0, 2).map((tag, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-gray-100 text-gray-600 text-[10px]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0 border-t border-gray-100 mt-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#6A1B1A] group-hover:text-[#D4AF37] transition-colors pt-3">
                      <span>Đọc tiếp bài viết</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
          /* =========================================================
             13.4. TRANG BÀI VIẾT CHI TIẾT (ARTICLE DETAIL VIEW)
             ========================================================= */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Cột chính (8 cols) */}
            <article className="lg:col-span-8 bg-white border border-[#E8DDD3] rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
              <button
                onClick={() => setActiveArticle(null)}
                className="text-xs text-gray-500 hover:text-[#6A1B1A] flex items-center gap-1 mb-2 cursor-pointer font-medium"
              >
                ← Quay lại danh sách tin tức & cẩm nang
              </button>

              <div className="space-y-3 pb-4 border-b border-gray-200">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#6A1B1A]/10 text-[#6A1B1A] uppercase tracking-wider inline-block">
                  {activeArticle.categoryLabel}
                </span>

                <h1 className="font-serif font-bold text-2xl sm:text-3xl md:text-4xl text-[#6A1B1A] leading-tight">
                  {activeArticle.title}
                </h1>

                <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap pt-1">
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{activeArticle.author}</span>
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{activeArticle.publishDate}</span>
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{activeArticle.readTime}</span>
                  </span>
                </div>
              </div>

              {/* Cover Image */}
              <div className="rounded-2xl overflow-hidden border border-[#E8DDD3] shadow-inner">
                <img
                  src={activeArticle.coverImage}
                  alt={activeArticle.title}
                  className="w-full h-80 object-cover"
                />
              </div>

              {/* 13.4. Mục lục bài viết (Table of Contents) */}
              {activeArticle.tableOfContents && activeArticle.tableOfContents.length > 0 && (
                <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#D4AF37]/50 space-y-2">
                  <span className="font-serif font-bold text-sm text-[#6A1B1A] uppercase tracking-wider block">
                    MỤC LỤC NỘI DUNG:
                  </span>
                  <ul className="space-y-1.5 text-xs">
                    {activeArticle.tableOfContents.map((toc) => (
                      <li key={toc.id}>
                        <a
                          href={`#${toc.id}`}
                          className="text-gray-700 hover:text-[#6A1B1A] hover:underline flex items-center gap-1.5"
                        >
                          <span className="text-[#D4AF37]">▸</span>
                          <span>{toc.title}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Article HTML Content */}
              <div
                className="article-content prose max-w-none text-gray-800 leading-relaxed space-y-4"
                dangerouslySetInnerHTML={{ __html: activeArticle.contentHtml }}
              />

              {/* Tags */}
              <div className="pt-6 border-t border-gray-200 flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <Tag className="w-4 h-4 text-[#D4AF37]" />
                  {activeArticle.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 text-xs"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({
                          title: activeArticle.title,
                          url: window.location.href
                        });
                      }
                    }}
                    className="p-2 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-100 cursor-pointer text-xs flex items-center gap-1"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Chia sẻ</span>
                  </button>
                </div>
              </div>

              {/* In-Article CTA Banner */}
              <div className="p-6 rounded-2xl bg-[#521312] text-white flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 shadow-lg">
                <div className="space-y-1 text-center sm:text-left">
                  <h4 className="font-serif font-bold text-lg text-[#F6DD86]">
                    Sẵn sàng khám phá cung đường biển Vũng Tàu?
                  </h4>
                  <p className="text-xs text-white/80">
                    Thuê xe máy đời mới tại Hoàng Anh – Giao xe tận nơi sau 10 phút!
                  </p>
                </div>

                <button
                  onClick={onOpenBookingModal}
                  className="golden-shine px-6 py-3 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-xl shrink-0 cursor-pointer"
                >
                  ĐẶT XE NGAY
                </button>
              </div>
            </article>

            {/* Cột phải: Bài viết liên quan & Hotline (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Related articles */}
              <div className="bg-white border border-[#E8DDD3] rounded-3xl p-6 shadow-sm space-y-4">
                <h4 className="font-serif font-bold text-base text-[#6A1B1A] pb-2 border-b border-[#E8DDD3]">
                  BÀI VIẾT CÙNG CHUYÊN MỤC
                </h4>

                <div className="space-y-4">
                  {relatedArticles.map((rel) => (
                    <div
                      key={rel.id}
                      onClick={() => {
                        setActiveArticle(rel);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="flex items-start gap-3 group cursor-pointer"
                    >
                      <img
                        src={rel.coverImage}
                        alt={rel.title}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 border border-gray-200"
                      />
                      <div className="space-y-1">
                        <span className="text-[10px] text-[#D4AF37] font-semibold uppercase block">
                          {rel.categoryLabel}
                        </span>
                        <h5 className="font-serif font-bold text-xs text-gray-900 group-hover:text-[#6A1B1A] transition-colors line-clamp-2 leading-snug">
                          {rel.title}
                        </h5>
                        <span className="text-[10px] text-gray-400 font-mono block">
                          {rel.publishDate}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hotline support widget */}
              <div className="bg-[#FAF8F5] border-2 border-[#D4AF37]/50 rounded-3xl p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#6A1B1A] text-[#F6DD86] flex items-center justify-center mx-auto shadow">
                  <Bike className="w-6 h-6" />
                </div>
                <h5 className="font-serif font-bold text-base text-[#6A1B1A]">
                  Tư Vấn Thuê Xe 24/7
                </h5>
                <p className="text-xs text-gray-600">
                  Cần tư vấn chọn xe máy phù hợp hoặc hỗ trợ cứu hộ? Gọi ngay cho chúng tôi:
                </p>
                <a
                  href="tel:0934355577"
                  className="font-mono font-bold text-base text-[#6A1B1A] block hover:underline"
                >
                  0934 355 577
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
