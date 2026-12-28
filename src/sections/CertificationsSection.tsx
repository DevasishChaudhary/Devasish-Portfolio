import { useEffect } from "react";
import { motion } from "framer-motion";
import { Award, ExternalLink, CheckCircle2 } from "lucide-react";

import { SECTION_MOUNTED_EVENT } from "../lib/sectionMounted";

// ═══════════════════════════════════════════════════════════════
// CERTIFICATIONS SECTION (lazy-loaded, below the fold)
// ═══════════════════════════════════════════════════════════════

const CERTIFICATIONS = [
  {
    title: "AWS Certified Solutions Architect – Associate",
    issuer: "Amazon Web Services (AWS)",
    date: "2026",
    image: "/img/AWS_Certified.png",
    verifyUrl:
      "https://cp.certmetrics.com/amazon/en/public/verify/credential/1b98ba7402c74be2aff72a13b0c35846",
    description:
      "Gained hands-on expertise in designing resilient, cost-optimised cloud architectures on AWS. Key areas of study included VPC networking, IAM security best practices, auto-scaling groups, load balancers, S3 storage strategies, RDS & DynamoDB data management, Lambda-based serverless patterns, and multi-region high-availability design. This certification validated my ability to select the right AWS services for real-world workloads and architect solutions that are both highly available and operationally efficient.",
    skills: [
      "EC2 & Auto Scaling",
      "VPC & Networking",
      "IAM & Security",
      "S3 & Storage",
      "RDS & DynamoDB",
      "Lambda & Serverless",
      "CloudFront & CDN",
      "High Availability",
      "Cost Optimisation",
    ],
  },
];

export default function CertificationsSection() {
  useEffect(() => {
    window.dispatchEvent(new Event(SECTION_MOUNTED_EVENT));
  }, []);

  return (
    <section
      id="certifications"
      className="relative py-32 px-6 md:px-16 lg:px-28"
      style={{ borderTop: "1px solid rgb(var(--ink) / 0.04)" }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <motion.div
          className="mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <p className="section-label font-mono text-[#e8542f] text-[11px] tracking-[0.35em] uppercase flex items-center gap-3 mb-4">
            <span className="inline-block w-8 h-px bg-[#e8542f]" />
            Certifications
          </p>
          <h2
            className="font-display text-ink leading-none"
            style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)" }}
          >
            My <span className="text-[#e8542f]">Credentials</span>
          </h2>
        </motion.div>

        {/* Certification Cards */}
        <div className="flex flex-col gap-8">
          {CERTIFICATIONS.map((cert, index) => (
            <motion.div
              key={cert.title}
              className="group relative rounded-2xl overflow-hidden hover-lift"
              style={{
                background:
                  "linear-gradient(145deg, rgb(var(--paper) / 0.8), rgb(var(--paper) / 0.95))",
                border: "1px solid rgb(var(--ink) / 0.06)",
              }}
              whileHover={{ borderColor: "rgba(232, 84, 47, 0.2)" }}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.7,
                delay: index * 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {/* Subtle orange glow on hover */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                style={{
                  background:
                    "radial-gradient(600px circle at 0% 50%, rgba(232, 84, 47, 0.04), transparent 60%)",
                }}
              />

              <div className="relative z-10 flex flex-col lg:flex-row gap-8 p-8 md:p-10">
                {/* Certificate Image */}
                <motion.div
                  className="flex-shrink-0 flex items-center justify-center"
                  whileHover={{ scale: 1.03 }}
                  transition={{ duration: 0.4 }}
                >
                  <div
                    className="relative rounded-xl overflow-hidden"
                    style={{
                      width: "clamp(200px, 30vw, 300px)",
                      border: "1px solid rgb(var(--ink) / 0.08)",
                      boxShadow: "0 8px 32px rgba(232, 84, 47, 0.10)",
                    }}
                  >
                    <img
                      src={cert.image}
                      alt={`${cert.title} certificate`}
                      className="w-full h-auto object-cover"
                    />
                    {/* Shine overlay on hover */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                      style={{
                        background:
                          "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 60%)",
                      }}
                    />
                  </div>
                </motion.div>

                {/* Content */}
                <div className="flex flex-col justify-between flex-1 gap-6">
                  {/* Header */}
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[#e8542f] p-1.5 rounded-lg bg-[#e8542f]/5 group-hover:bg-[#e8542f]/10 transition-colors">
                            <Award className="w-4 h-4" />
                          </span>
                          <span className="font-mono text-[10px] text-ink-soft uppercase tracking-[0.2em]">
                            {cert.issuer}
                          </span>
                        </div>
                        <h3
                          className="font-display text-ink leading-tight"
                          style={{ fontSize: "clamp(1.2rem, 2.5vw, 1.75rem)" }}
                        >
                          {cert.title}
                        </h3>
                      </div>

                      {/* Year badge */}
                      <span
                        className="font-mono text-[11px] px-3 py-1.5 rounded-full border text-[#e8542f] flex-shrink-0"
                        style={{
                          borderColor: "rgba(232, 84, 47, 0.2)",
                          background: "rgba(232, 84, 47, 0.05)",
                        }}
                      >
                        {cert.date}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-ink-soft text-sm leading-relaxed">
                      {cert.description}
                    </p>
                  </div>

                  {/* Skill tags */}
                  <div className="flex flex-wrap gap-2">
                    {cert.skills.map((skill) => (
                      <motion.span
                        key={skill}
                        className="font-mono text-[11px] px-3 py-1.5 rounded-full border text-ink-soft transition-all duration-300 cursor-default"
                        style={{
                          background: "rgb(var(--ink) / 0.03)",
                          borderColor: "rgb(var(--ink) / 0.06)",
                        }}
                        whileHover={{
                          backgroundColor: "rgba(232, 84, 47, 0.08)",
                          borderColor: "rgba(232, 84, 47, 0.2)",
                          color: "#e8542f",
                        }}
                      >
                        {skill}
                      </motion.span>
                    ))}
                  </div>

                  {/* Verify button row */}
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#e8542f] flex-shrink-0" />
                    <span className="font-mono text-[11px] text-ink-soft uppercase tracking-[0.15em]">
                      Verified Credential
                    </span>
                    <div className="flex-1 h-px bg-ink/5" />
                    <motion.a
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] px-5 py-2.5 rounded-lg border border-[#e8542f]/20 text-[#e8542f] hover:bg-[#e8542f]/10 hover:border-[#e8542f]/40 transition-all duration-300"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <ExternalLink className="w-3 h-3" />
                      Verify Credential
                    </motion.a>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
