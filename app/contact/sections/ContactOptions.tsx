"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { contactOptionsData } from "../../data/contactData";
import { Mail, Send, ChevronDown, Check } from "lucide-react";
import { Turnstile } from "react-turnstile";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function ContactOptions() {
  const sectionRef = useRef<HTMLElement>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    industry: "",
    website: "",
    projectType: "",
    budget: "",
    timeline: "",
    message: "",
    website_url: "" // Honeypot field for spam protection
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const elements = sectionRef.current?.querySelectorAll(".reveal");
      elements?.forEach((el, i) => {
        gsap.fromTo(el, 
          { y: 40, opacity: 0 }, 
          { 
            y: 0, 
            opacity: 1, 
            duration: 0.8, 
            delay: i * 0.1, 
            ease: EASE,
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              toggleActions: "play none none reverse"
            }
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Honeypot check - if the hidden field is filled, it's a bot
    if (formData.website_url) {
      console.log('Spam detected via honeypot');
      return;
    }
    
    // Turnstile validation
    if (!turnstileToken) {
      alert('Please complete the security verification');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Calculate estimated intent score based on budget and project type
      const budgetValue = formData.budget;
      let intentScore = 5; // Base score
      
      // Higher score for higher budgets
      if (budgetValue.includes('1000000') || budgetValue.includes('5000000')) intentScore += 3;
      else if (budgetValue.includes('500000')) intentScore += 2;
      else if (budgetValue.includes('100000')) intentScore += 1;
      
      // Higher score for specific project types
      if (formData.projectType && formData.projectType !== '') intentScore += 1;
      
      // Prepare lead data for CRM
      const leadData = {
        name: formData.name,
        email: formData.email,
        phone_number: formData.phone,
        company: formData.company,
        industry: formData.industry,
        country: '', // Will be determined later
        revenue: formData.budget,
        intentScore: Math.min(intentScore, 10),
        messages: [
          {
            role: 'user',
            content: `Project Type: ${formData.projectType}\nBudget: ${formData.budget}\nTimeline: ${formData.timeline}\nWebsite: ${formData.website || 'Not provided'}\nPhone: ${formData.phone || 'Not provided'}\n\nMessage:\n${formData.message}`,
            timestamp: new Date().toISOString()
          }
        ],
        source: 'contact_form',
        product_type: formData.projectType,
        main_problem: formData.message.substring(0, 500), // First 500 chars
        turnstileToken,
      };
      
      // Save lead to CRM
      const response = await fetch('/api/crm/saveLead', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(leadData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to save lead');
      }
      
      const result = await response.json();
      
      if (result.success) {
        setIsSubmitted(true);
      } else {
        throw new Error(result.error || 'Failed to save lead');
      }
    } catch (error) {
      console.error('Form submission error:', error);
      alert('There was an error submitting your inquiry. Please try again or email us directly at exilencegroup@gmail.com');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section ref={sectionRef} className="relative py-20 md:py-24 lg:py-32 bg-[#0B0B0C]">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/[0.02] rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          {/* Email Section */}
          <div className="reveal">
            <div className="bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-6 md:p-8 lg:p-12 hover:border-white/20 transition-all duration-500 h-full">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-4 bg-white/10 rounded-xl">
                  <Mail className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white">{contactOptionsData.emailSection.title}</h3>
              </div>

              <ul className="space-y-4 mb-10">
                {contactOptionsData.emailSection.items.map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-[#D4D4D8]">
                    <div className="w-2 h-2 bg-white/40 rounded-full" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="pt-8 border-t border-white/10">
                <span className="text-sm text-white/50 uppercase tracking-wider">{contactOptionsData.emailSection.label}</span>
                <a 
                  href={`mailto:${contactOptionsData.emailSection.email}`}
                  className="block mt-2 text-xl lg:text-2xl text-white font-medium hover:text-[#D4D4D8] transition-colors"
                >
                  {contactOptionsData.emailSection.email}
                </a>
              </div>
            </div>
          </div>

          {/* Form Section */}
          <div className="reveal">
            <div className="bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-6 md:p-8 lg:p-12 hover:border-white/20 transition-all duration-500 h-full">
              <h3 className="text-2xl font-bold text-white mb-8">{contactOptionsData.formSection.title}</h3>

              {isSubmitted ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-6">
                    <Check className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="text-xl font-bold text-white mb-2">Inquiry Submitted!</h4>
                  <p className="text-[#D4D4D8]">{contactOptionsData.formSection.note}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Honeypot field for spam protection - hidden from users */}
                  <input
                    type="text"
                    name="website_url"
                    value={formData.website_url}
                    onChange={(e) => setFormData({...formData, website_url: e.target.value})}
                    className="hidden"
                    tabIndex={-1}
                    autoComplete="off"
                  />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm text-white/70 mb-2">{contactOptionsData.formSection.fields.name.label}</label>
                      <input
                        type={contactOptionsData.formSection.fields.name.type}
                        placeholder={contactOptionsData.formSection.fields.name.placeholder}
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-white/70 mb-2">{contactOptionsData.formSection.fields.email.label}</label>
                      <input
                        type={contactOptionsData.formSection.fields.email.type}
                        placeholder={contactOptionsData.formSection.fields.email.placeholder}
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm text-white/70 mb-2">{contactOptionsData.formSection.fields.phone.label}</label>
                      <input
                        type={contactOptionsData.formSection.fields.phone.type}
                        placeholder={contactOptionsData.formSection.fields.phone.placeholder}
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-white/70 mb-2">{contactOptionsData.formSection.fields.company.label}</label>
                      <input
                        type={contactOptionsData.formSection.fields.company.type}
                        placeholder={contactOptionsData.formSection.fields.company.placeholder}
                        value={formData.company}
                        onChange={(e) => setFormData({...formData, company: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative">
                      <label className="block text-sm text-white/70 mb-2">{contactOptionsData.formSection.fields.industry.label}</label>
                      <select
                        value={formData.industry}
                        onChange={(e) => setFormData({...formData, industry: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30 transition-colors appearance-none cursor-pointer"
                        required
                      >
                        {contactOptionsData.formSection.fields.industry.options.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-[#1a1a1a]">{opt.label}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-[42px] w-5 h-5 text-white/50 pointer-events-none" />
                    </div>
                    <div>
                      <label className="block text-sm text-white/70 mb-2">{contactOptionsData.formSection.fields.website.label}</label>
                      <input
                        type={contactOptionsData.formSection.fields.website.type}
                        placeholder={contactOptionsData.formSection.fields.website.placeholder}
                        value={formData.website}
                        onChange={(e) => setFormData({...formData, website: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative">
                      <label className="block text-sm text-white/70 mb-2">{contactOptionsData.formSection.fields.projectType.label}</label>
                      <select
                        value={formData.projectType}
                        onChange={(e) => setFormData({...formData, projectType: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30 transition-colors appearance-none cursor-pointer"
                        required
                      >
                        {contactOptionsData.formSection.fields.projectType.options.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-[#1a1a1a]">{opt.label}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-[42px] w-5 h-5 text-white/50 pointer-events-none" />
                    </div>
                    <div className="relative">
                      <label className="block text-sm text-white/70 mb-2">{contactOptionsData.formSection.fields.budget.label}</label>
                      <select
                        value={formData.budget}
                        onChange={(e) => setFormData({...formData, budget: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30 transition-colors appearance-none cursor-pointer"
                        required
                      >
                        {contactOptionsData.formSection.fields.budget.options.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-[#1a1a1a]">{opt.label}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-[42px] w-5 h-5 text-white/50 pointer-events-none" />
                    </div>
                  </div>

                  <div className="relative">
                    <label className="block text-sm text-white/70 mb-2">{contactOptionsData.formSection.fields.timeline.label}</label>
                    <select
                      value={formData.timeline}
                      onChange={(e) => setFormData({...formData, timeline: e.target.value})}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30 transition-colors appearance-none cursor-pointer"
                      required
                    >
                      {contactOptionsData.formSection.fields.timeline.options.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-[#1a1a1a]">{opt.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-[42px] w-5 h-5 text-white/50 pointer-events-none" />
                  </div>

                  <div>
                    <label className="block text-sm text-white/70 mb-2">{contactOptionsData.formSection.fields.message.label}</label>
                    <textarea
                      placeholder={contactOptionsData.formSection.fields.message.placeholder}
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      rows={4}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors resize-none"
                      required
                    />
                  </div>

                  {/* Cloudflare Turnstile for bot protection */}
                  <div className="flex justify-center">
                    <Turnstile
                      sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "0x4AAAAAAAxxxxxxxxxxxxxxxxxx"}
                      onSuccess={(token) => setTurnstileToken(token)}
                      onError={() => setTurnstileToken(null)}
                      onExpire={() => setTurnstileToken(null)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 md:px-8 md:py-4 bg-white text-[#0B0B0C] font-semibold rounded-lg hover:bg-[#A1A1AA] transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    {isSubmitting ? (
                      <div className="w-6 h-6 border-2 border-[#0B0B0C]/30 border-t-[#0B0B0C] rounded-full animate-spin" />
                    ) : (
                      <>
                        {contactOptionsData.formSection.cta}
                        <Send className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
