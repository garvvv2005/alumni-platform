import Navbar from '@/components/Navbar';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      
      <main style={{ flex: 1 }}>
        {/* HERO SECTION */}
        <section className="section section-alt" style={{ padding: '6rem 0 4rem 0', overflow: 'hidden' }}>
          <div className="container">
            <div className="flex flex-col items-center text-center" style={{ maxWidth: '800px', margin: '0 auto', gap: '1.5rem' }}>
              <div className="badge badge-blue">SVVV Official Alumni Network</div>
              <h1 style={{ fontSize: '3.5rem', letterSpacing: '-0.02em', color: 'var(--primary)' }}>
                Digital Platform for Centralized Alumni Data Management & Engagement
              </h1>
              <p className="text-muted" style={{ fontSize: '1.25rem', maxWidth: '680px' }}>
                A secure, intelligent platform connecting students, alumni, and institutions through professional networking, mentorship, career opportunities, events, and meaningful engagement.
              </p>
              
              <div className="flex gap-4" style={{ marginTop: '1rem' }}>
                <Link href="/#alumni-network" className="btn btn-primary" style={{ padding: '0.875rem 2rem', fontSize: '1rem' }}>
                  Explore Platform
                </Link>
                <Link href="#alumni-network" className="btn btn-secondary" style={{ padding: '0.875rem 2rem', fontSize: '1rem' }}>
                  See How It Works
                </Link>
              </div>
            </div>

            {/* REALISTIC UI MOCKUP IN HERO */}
            <div style={{ marginTop: '4rem', display: 'flex', justifyContent: 'center' }}>
              <div className="ui-mockup" style={{ width: '100%', maxWidth: '1000px' }}>
                <div className="ui-mockup-header">
                  <div className="ui-mockup-dots">
                    <div className="ui-mockup-dot"></div>
                    <div className="ui-mockup-dot"></div>
                    <div className="ui-mockup-dot"></div>
                  </div>
                  <div style={{ marginLeft: '1rem' }}>alumni.svvv.edu.in/dashboard</div>
                </div>
                <div style={{ display: 'flex', borderTop: '1px solid var(--border)' }}>
                  <div style={{ width: '220px', padding: '1.5rem 1rem', borderRight: '1px solid var(--border)', background: 'var(--surface-hover)' }}>
                    <div className="flex flex-col gap-2">
                      <div style={{ padding: '0.5rem', background: 'var(--border)', borderRadius: 'var(--radius)', fontSize: '0.875rem', fontWeight: 500 }}>Dashboard</div>
                      <div style={{ padding: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Alumni Directory</div>
                      <div style={{ padding: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Mentorship</div>
                      <div style={{ padding: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Opportunities</div>
                    </div>
                  </div>
                  <div style={{ flex: 1, padding: '2rem', background: 'var(--background)' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Welcome back, Rahul</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                      <div className="card card-body">
                        <div className="text-muted text-sm font-medium">Profile Views</div>
                        <div style={{ fontSize: '1.75rem', fontWeight: 600, marginTop: '0.5rem' }}>248</div>
                      </div>
                      <div className="card card-body">
                        <div className="text-muted text-sm font-medium">Mentorship Requests</div>
                        <div style={{ fontSize: '1.75rem', fontWeight: 600, marginTop: '0.5rem' }}>3</div>
                      </div>
                      <div className="card card-body">
                        <div className="text-muted text-sm font-medium">Upcoming Events</div>
                        <div style={{ fontSize: '1.75rem', fontWeight: 600, marginTop: '0.5rem' }}>1</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ALUMNI DISCOVERY SECTION */}
        <section className="section section-light" id="alumni-network">
          <div className="container">
            <div style={{ display: 'flex', gap: '4rem', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Centralized Alumni Network</h2>
                <p className="text-muted" style={{ fontSize: '1.125rem', marginBottom: '2rem' }}>
                  Verified and structured alumni profiles in one secure platform. Connect with graduates across graduation years, departments, and leading global companies.
                </p>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <li className="flex items-center gap-4"><span className="badge badge-green">✓</span> Institutional Verification</li>
                  <li className="flex items-center gap-4"><span className="badge badge-green">✓</span> Advanced Filtering by Industry</li>
                  <li className="flex items-center gap-4"><span className="badge badge-green">✓</span> Direct Professional Messaging</li>
                </ul>
              </div>
              <div style={{ flex: 1 }}>
                <div className="ui-mockup" style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ flex: 1, padding: '0.625rem 1rem', background: 'var(--surface-hover)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      Search alumni by name, company, skill...
                    </div>
                    <div className="btn btn-primary" style={{ padding: '0.625rem 1.5rem' }}>Search</div>
                  </div>
                  <div className="flex flex-col gap-4">
                    <div className="card card-body flex items-center justify-between" style={{ padding: '1rem' }}>
                      <div className="flex items-center gap-4">
                        <div className="avatar">A</div>
                        <div>
                          <div className="font-semibold">Anjali Sharma <span className="text-muted font-normal text-sm" style={{ marginLeft: '4px' }}>• Class of 2018</span></div>
                          <div className="text-sm text-muted">Senior Software Engineer at Google</div>
                        </div>
                      </div>
                      <div className="btn btn-secondary text-sm">View Profile</div>
                    </div>
                    <div className="card card-body flex items-center justify-between" style={{ padding: '1rem' }}>
                      <div className="flex items-center gap-4">
                        <div className="avatar">V</div>
                        <div>
                          <div className="font-semibold">Vikram Patel <span className="text-muted font-normal text-sm" style={{ marginLeft: '4px' }}>• Class of 2015</span></div>
                          <div className="text-sm text-muted">Data Scientist at Microsoft</div>
                        </div>
                      </div>
                      <div className="btn btn-secondary text-sm">View Profile</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AI MENTORSHIP SECTION */}
        <section className="section section-alt" id="mentorship">
          <div className="container">
            <div style={{ display: 'flex', gap: '4rem', alignItems: 'center', flexDirection: 'row-reverse' }}>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Intelligent Mentorship</h2>
                <p className="text-muted" style={{ fontSize: '1.125rem', marginBottom: '2rem' }}>
                  AI-assisted recommendations connect students with relevant alumni mentors. The system analyzes career goals, skill gaps, and industry trends to surface the perfect guidance.
                </p>
                <div className="btn btn-secondary">Learn about our matching algorithm</div>
              </div>
              <div style={{ flex: 1 }}>
                <div className="ui-mockup" style={{ padding: '2rem' }}>
                  <div className="text-sm font-medium text-muted" style={{ marginBottom: '0.5rem' }}>Student Goal</div>
                  <div style={{ fontSize: '1.125rem', fontWeight: 500, marginBottom: '2rem' }}>"Looking for guidance in Machine Learning & System Design"</div>
                  
                  <div className="text-sm font-medium text-muted" style={{ marginBottom: '1rem' }}>Recommended Mentors (98% Match)</div>
                  
                  <div className="card card-body" style={{ borderLeft: '4px solid var(--secondary)' }}>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-4">
                        <div className="avatar avatar-lg">S</div>
                        <div>
                          <div className="font-semibold">Siddharth Desai</div>
                          <div className="text-sm text-muted">Staff ML Engineer, NVIDIA • 8 yrs exp</div>
                          <div className="flex gap-2" style={{ marginTop: '0.5rem' }}>
                            <span className="badge">System Design</span>
                            <span className="badge">PyTorch</span>
                          </div>
                        </div>
                      </div>
                      <div className="btn btn-primary text-sm">Request Mentorship</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* METRICS & DASHBOARD SECTION */}
        <section className="section section-light" id="platform-impact" style={{ background: '#0F172A', color: 'white' }}>
          <div className="container text-center">
            <h2 style={{ fontSize: '2.5rem', marginBottom: '3rem', color: 'white' }}>Built for Institutional Scale</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem', marginBottom: '4rem' }}>
              <div>
                <div style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--secondary)' }}>12.4k</div>
                <div style={{ color: 'var(--text-muted)' }}>Verified Alumni</div>
              </div>
              <div>
                <div style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--secondary)' }}>1,240</div>
                <div style={{ color: 'var(--text-muted)' }}>Active Mentorships</div>
              </div>
              <div>
                <div style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--secondary)' }}>320+</div>
                <div style={{ color: 'var(--text-muted)' }}>Career Opportunities</div>
              </div>
              <div>
                <div style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--secondary)' }}>₹24.5L</div>
                <div style={{ color: 'var(--text-muted)' }}>Funds Raised</div>
              </div>
            </div>
          </div>
        </section>

        {/* TRUST & VERIFICATION */}
        <section className="section section-alt text-center">
          <div className="container">
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Verified Alumni Network</h2>
            <p className="text-muted" style={{ maxWidth: '600px', margin: '0 auto 2rem auto' }}>
              Profiles are verified through institutional records and appropriate verification mechanisms to ensure a safe, professional, and reliable networking environment.
            </p>
            <div className="flex justify-center gap-6 text-sm font-medium text-muted">
              <span className="flex items-center gap-2">✓ Verified Alumni Records</span>
              <span className="flex items-center gap-2">✓ Institutional Oversight</span>
              <span className="flex items-center gap-2">✓ Secure Data Protection</span>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', padding: '4rem 0 2rem 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '3rem', marginBottom: '3rem' }}>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>SVVV Alumni Platform</div>
              <p className="text-sm text-muted">
                Turning an alumni database into a living professional network. Designed for continuous engagement and meaningful connections.
              </p>
            </div>
            <div>
              <div className="font-semibold" style={{ marginBottom: '1rem' }}>Platform</div>
              <ul className="text-sm text-muted flex flex-col gap-2" style={{ listStyle: 'none' }}>
                <li><Link href="/#alumni-network">Alumni Directory</Link></li>
                <li><Link href="/#mentorship">Mentorship</Link></li>
                <li><Link href="/#platform-impact">Opportunities</Link></li>
              </ul>
            </div>
            <div>
              <div className="font-semibold" style={{ marginBottom: '1rem' }}>Institution</div>
              <ul className="text-sm text-muted flex flex-col gap-2" style={{ listStyle: 'none' }}>
                <li><Link href="#">About</Link></li>
                <li><Link href="#">Contact</Link></li>
                <li><Link href="#">Privacy Policy</Link></li>
                <li><Link href="#">Terms of Service</Link></li>
              </ul>
            </div>
            <div>
              <div className="font-semibold" style={{ marginBottom: '1rem' }}>Resources</div>
              <ul className="text-sm text-muted flex flex-col gap-2" style={{ listStyle: 'none' }}>
                <li><Link href="#">Help Center</Link></li>
                <li><Link href="#">FAQs</Link></li>
              </ul>
            </div>
          </div>
          <div className="text-center text-sm text-muted" style={{ borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
            © {new Date().getFullYear()} Shri Vaishnav Vidhyapeeth Vishwavidhalaya. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
