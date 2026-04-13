class JobEvaluator {
  constructor() {
    // Your target criteria for scoring jobs
    this.targetTitles = [
      'chief marketing officer', 'cmo', 'vp marketing', 'vp of marketing',
      'svp marketing', 'svp of marketing', 'senior vice president marketing',
      'head of marketing', 'head of ai', 'head of digital', 'head of growth'
    ];

    this.strongFitSignals = [
      'building', 'rebuilding', 'startup', 'series b', 'series c', 'ipo',
      'acquisition', 'demand generation', 'pipeline', 'revenue marketing',
      'sdr', 'bdr', 'sales development', 'ai', 'automation', 'marketing technology',
      'cross-functional', 'sales alignment'
    ];

    this.targetVerticals = [
      'saas', 'software', 'b2b', 'technology', 'tech', 'cloud', 'api',
      'platform', 'enterprise software', 'business software', 'crm',
      'cybersecurity', 'security', 'ai', 'machine learning', 'data analytics',
      'martech', 'adtech', 'devops', 'infrastructure', 'fintech', 'payments',
      'blockchain', 'cryptocurrency', 'digital banking', 'financial technology',
      'compliance technology', 'regtech', 'insurtech'
    ];

    // Enhanced disqualifiers based on user feedback
    this.disqualifiers = [
      // Industry disqualifiers - Healthcare/Medical
      'healthcare', 'medical', 'hospital', 'pharma', 'pharmaceutical', 'biotech',
      'biogen', 'patient', 'lupus', 'oncology', 'clinical', 'therapeutic',
      'infusion therapies', 'medical device', 'biomedical', 'health',
      'baxter', 'videohealth', 'videa health',

      // Consumer brands and retail
      'b2c', 'consumer', 'retail', 'fashion', 'apparel', 'clothing', 'clothes',
      'fabletics', 'meundies', 'chicken coup', 'food', 'restaurant', 'dining',
      'cosmetic', 'beauty', 'pets', 'pet food', 'animal', 'dog food', 'cat food',
      'subscription box', 'food delivery',

      // Finance and financial services
      'finance', 'fp&a', 'fpa', 'financial planning', 'financial manager',
      'investment', 'banking', 'insurance', 'wealth', 'corebridge financial',
      'strategic finance', 'finance manager', 'financial analyst',

      // Agencies, consulting, nonprofits
      'nonprofit', 'non-profit', 'agency', 'consulting', 'advisory',
      'research and advisory', 'analyst firm', 'consulting firm', 'adparlor',
      'association', 'membership', 'training', 'development', 'talent development',

      // Specific companies to avoid
      'upwork', 'biogen', 'fabletics', 'meundies', 'chicken coup', 'baxter',
      'videohealth', 'videa health', 'corebridge financial', 'adparlor',

      // Sales roles (not marketing)
      'vp sales', 'vp, sales', 'vice president sales', 'sales director',
      'head of sales', 'chief sales officer', 'sales manager', 'sales lead',
      'creator marketing', // AdParlor specific rejection

      // Product marketing (user specifically rejected)
      'product marketing', 'pmm', 'product marketing manager', 'vp product marketing',
      'vp, product marketing', 'head of product marketing',

      // Event and field marketing
      'event', 'events', 'field marketing', 'partner marketing', 'channel marketing',
      'marketing events', 'event marketing',

      // Technical/non-marketing roles
      'technical program management', 'program management', 'technical program',
      'operations', 'engineering', 'technical', 'architect', 'developer',
      'administrator', 'analyst', 'data analyst', 'business analyst',

      // Junior level roles
      'coordinator', 'specialist', 'associate', 'assistant', 'intern',
      'chief of staff', 'staff', 'manager', 'senior manager',

      // Other industries
      'real estate', 'education', 'government', 'energy', 'oil', 'gas',
      'manufacturing', 'automotive', 'aerospace', 'defense',
      'law', 'legal', 'law firm', 'attorney', 'lawyer', 'dental', 'dentist',
      'fundraising', 'fund raising', 'nonprofit hr', 'recruitment',

      // Role type exclusions based on feedback
      'brand marketing', 'brand &', 'brand and', 'integrated marketing',
      'data analytics', 'analytics', 'client', 'account executive',
      'chief operating officer', 'coo', 'operating officer',
      'key client', 'named account', 'account management',

      // Employment types
      'contractor', 'contract', 'freelance', 'part time', 'part-time',
      'temporary', 'contract position', 'consulting position'
    ];

    this.minBaseSalary = 220000;
    this.targetCompSizeMin = 50;
    this.targetCompSizeMax = 2000;
  }

  evaluateJob(job) {
    const evaluation = {
      job: job,
      fitScore: 'Marginal',
      compFlag: 'UNCONFIRMED',
      isDisqualified: false,
      disqualificationReason: null,
      fitRationale: '',
      scores: {
        title: 0,
        company: 0,
        description: 0,
        compensation: 0,
        location: 0
      }
    };

    // Check for disqualifiers first
    const disqualification = this.checkDisqualifiers(job);
    if (disqualification) {
      evaluation.isDisqualified = true;
      evaluation.disqualificationReason = disqualification;
      evaluation.fitScore = 'DISQUALIFIED';
      return evaluation;
    }

    // Score different aspects
    evaluation.scores.title = this.scoreTitle(job.title);

    // If title doesn't meet VP level requirement, disqualify
    if (evaluation.scores.title === 0) {
      evaluation.isDisqualified = true;
      evaluation.disqualificationReason = 'Below VP/executive level';
      evaluation.fitScore = 'DISQUALIFIED';
      return evaluation;
    }

    evaluation.scores.company = this.scoreCompany(job);
    evaluation.scores.description = this.scoreDescription(job.description);
    evaluation.scores.compensation = this.scoreCompensation(job);
    evaluation.scores.location = this.scoreLocation(job.location);

    // Calculate overall fit score
    const totalScore = Object.values(evaluation.scores).reduce((sum, score) => sum + score, 0);
    evaluation.fitScore = this.calculateFitScore(totalScore);

    // Set compensation flag
    evaluation.compFlag = this.getCompensationFlag(job);

    // Generate fit rationale
    evaluation.fitRationale = this.generateFitRationale(job, evaluation.scores);

    return evaluation;
  }

  checkDisqualifiers(job) {
    const title = job.title.toLowerCase();
    const description = (job.description || '').toLowerCase();
    const company = job.company.toLowerCase();
    const content = `${title} ${description} ${company}`;

    // Check salary disqualification first
    if (job.salary_max && job.salary_max < this.minBaseSalary) {
      return `comp - max salary $${job.salary_max.toLocaleString()} below $220K minimum`;
    }

    // Specific title patterns that are always rejected
    if (title.includes('sales') && !title.includes('marketing')) {
      return 'sales role - not marketing';
    }

    if (title.includes('product marketing')) {
      return 'product marketing - user preference against PMM roles';
    }

    if (title.includes('field marketing') || title.includes('event')) {
      return 'field/event marketing - not demand generation focused';
    }

    if (title.includes('technical program') || title.includes('program management')) {
      return 'technical/program management - not marketing';
    }

    // New patterns from recent feedback
    if (title.includes('brand') && (title.includes('vp') || title.includes('vice president'))) {
      return 'brand marketing role - user prefers demand generation';
    }

    if (title.includes('data analytics') || title.includes('analytics')) {
      return 'data analytics role - not marketing';
    }

    if (title.includes('client') || title.includes('account executive')) {
      return 'client/account role - not marketing leadership';
    }

    if (title.includes('coo') || title.includes('chief operating') || title.includes('operating officer')) {
      return 'operations role - not marketing';
    }

    if (title.includes('fundraising') || title.includes('fund raising')) {
      return 'fundraising role - not marketing';
    }

    // Check company-specific blacklist
    const bannedCompanies = [
      'upwork', 'biogen', 'fabletics', 'meundies', 'chicken coup', 'baxter',
      'videohealth', 'videa health', 'corebridge financial', 'adparlor',
      'zinda law group', 'aspen dental', 'coopercompanies', 'proskauer',
      'save the children', 'nonprofit hr',
      'recruiting', 'law', 'legal', 'dental', 'manufacturing'
    ];

    for (const bannedCompany of bannedCompanies) {
      if (company.includes(bannedCompany)) {
        return `banned company - ${bannedCompany}`;
      }
    }

    // Check for disqualifying terms in content
    for (const disqualifier of this.disqualifiers) {
      if (content.includes(disqualifier)) {
        return `disqualified - contains '${disqualifier}'`;
      }
    }

    // Check for junior roles
    if (this.isJuniorRole(job.title)) {
      return 'below VP/executive level';
    }

    // Check for pure brand/comms roles
    if (this.isPureBrandRole(content)) {
      return 'pure brand/communications role with no pipeline responsibility';
    }

    // Enhanced location check
    if (job.location && !this.isAcceptableLocation(job.location)) {
      return 'location requires relocation (not remote/Denver)';
    }

    // Must be B2B tech/SaaS/fintech focused
    if (!this.isTargetIndustry(content)) {
      return 'not B2B tech/SaaS/fintech industry';
    }

    return null;
  }

  scoreTitle(title) {
    const titleLower = title.toLowerCase();

    // Perfect matches - only true executive roles
    if (this.targetTitles.some(target => titleLower.includes(target))) {
      return 30;
    }

    // Must be VP level or above for any score
    if (titleLower.includes('vp ') || titleLower.includes('vice president') ||
        titleLower.includes('svp ') || titleLower.includes('senior vice president') ||
        titleLower.includes('head of') || titleLower.includes('chief')) {
      if (titleLower.includes('marketing')) {
        return 25;
      }
    }

    // Senior Director at larger companies (will be validated by company scoring)
    if (titleLower.includes('senior director') || titleLower.includes('sr. director') ||
        titleLower.includes('sr director')) {
      if (titleLower.includes('marketing')) {
        return 20; // Good fit but needs large company validation
      }
    }

    // Reject anything below Senior Director level
    return 0;
  }

  scoreCompany(job) {
    const companyInfo = `${job.company} ${job.description}`.toLowerCase();
    let score = 0;

    // Target verticals
    this.targetVerticals.forEach(vertical => {
      if (companyInfo.includes(vertical)) {
        score += 10;
      }
    });

    // Company stage indicators
    if (companyInfo.includes('series b') || companyInfo.includes('series c')) {
      score += 15;
    }

    // Larger public companies (good for Senior Director roles)
    if (companyInfo.includes('public company') || companyInfo.includes('publicly traded') ||
        companyInfo.includes('nasdaq') || companyInfo.includes('nyse') ||
        companyInfo.includes('fortune') || companyInfo.includes('global') ||
        companyInfo.includes('enterprise') || companyInfo.includes('multinational')) {
      score += 20; // Higher score for larger companies
    }

    if (companyInfo.includes('ipo')) {
      score += 15;
    }

    if (companyInfo.includes('startup') || companyInfo.includes('early stage')) {
      score += 5;
    }

    return Math.min(score, 25);
  }

  scoreDescription(description) {
    if (!description) return 0;

    const descLower = description.toLowerCase();
    let score = 0;

    // Strong fit signals
    this.strongFitSignals.forEach(signal => {
      if (descLower.includes(signal)) {
        score += 3;
      }
    });

    // AI/automation specific (your differentiator)
    if (descLower.includes('ai') && descLower.includes('marketing')) {
      score += 10;
    }

    if (descLower.includes('acquisition') || descLower.includes('m&a')) {
      score += 10;
    }

    if (descLower.includes('build marketing') || descLower.includes('establish marketing')) {
      score += 8;
    }

    return Math.min(score, 25);
  }

  scoreCompensation(job) {
    if (job.salary_min && job.salary_min >= 240000) {
      return 15; // Target range
    }

    if (job.salary_min && job.salary_min >= this.minBaseSalary) {
      return 10; // Acceptable range
    }

    if (job.salary_max && job.salary_max >= 240000) {
      return 8; // Range overlaps target
    }

    return 5; // Unconfirmed but not disqualified
  }

  scoreLocation(location) {
    if (!location) return 5;

    const locationLower = location.toLowerCase();

    if (locationLower.includes('remote')) {
      return 15;
    }

    if (locationLower.includes('denver')) {
      return 15;
    }

    if (locationLower.includes('hybrid')) {
      return 10;
    }

    return 0; // Requires relocation
  }

  calculateFitScore(totalScore) {
    if (totalScore >= 80) return 'Strong';
    if (totalScore >= 50) return 'Good';
    return 'Marginal';
  }

  getCompensationFlag(job) {
    if (job.salary_max && job.salary_max < this.minBaseSalary) {
      return 'DISQUALIFIED';
    }

    if (job.salary_min && job.salary_min >= 240000) {
      return 'CONFIRMED';
    }

    if (job.salary_min && job.salary_min >= this.minBaseSalary && job.salary_min < 240000) {
      return 'FLAGGED';
    }

    return 'UNCONFIRMED';
  }

  generateFitRationale(job, scores) {
    const reasons = [];

    if (scores.title >= 20) {
      reasons.push('Strong title match for executive marketing role');
    }

    if (scores.company >= 15) {
      reasons.push('Target vertical and company stage');
    }

    if (scores.description >= 15) {
      reasons.push('Role description aligns with your differentiators (AI, acquisition experience, building functions)');
    }

    if (scores.compensation >= 10) {
      reasons.push('Compensation meets target range');
    } else if (scores.compensation < 5) {
      reasons.push('Compensation may be below target');
    }

    if (scores.location >= 10) {
      reasons.push('Location preference match (remote/Denver)');
    }

    if (reasons.length === 0) {
      reasons.push('Limited alignment with target criteria');
    }

    return reasons.join('. ') + '.';
  }

  isJuniorRole(title) {
    const juniorTerms = [
      'coordinator', 'specialist', 'associate', 'analyst', 'assistant', 'intern',
      'chief of staff', 'staff', 'manager', 'senior manager', 'lead', 'principal',
      'consultant' // Based on feedback about consultants
    ];
    const titleLower = title.toLowerCase();

    // Executive levels that are acceptable
    const executiveLevels = [
      'cmo', 'chief marketing officer',
      'vp', 'vice president',
      'svp', 'senior vice president',
      'head of', 'senior director', 'sr. director', 'sr director'
    ];

    // If it contains an executive level term, it's not junior
    for (const exec of executiveLevels) {
      if (titleLower.includes(exec)) {
        return false;
      }
    }

    // Check for junior terms
    return juniorTerms.some(term => titleLower.includes(term));
  }

  isPureBrandRole(content) {
    const brandOnlyTerms = ['brand marketing', 'communications only', 'pr only', 'creative only'];
    const pipelineTerms = ['demand gen', 'pipeline', 'revenue', 'leads', 'sales'];

    const hasBrandOnly = brandOnlyTerms.some(term => content.includes(term));
    const hasPipeline = pipelineTerms.some(term => content.includes(term));

    return hasBrandOnly && !hasPipeline;
  }

  isAcceptableLocation(location) {
    if (!location) return true; // Assume remote if not specified

    const locationLower = location.toLowerCase();

    // Accept remote jobs
    if (locationLower.includes('remote') || locationLower.includes('anywhere') ||
        locationLower.includes('work from home') || locationLower.includes('wfh') ||
        locationLower.includes('distributed') || locationLower.includes('virtual')) {
      return true;
    }

    // Accept Denver area
    if (locationLower.includes('denver') || locationLower.includes('colorado') ||
        locationLower.includes('boulder') || locationLower.includes('co ')) {
      return true;
    }

    // Accept US-wide (could be remote)
    if (locationLower === 'us' || locationLower === 'usa' ||
        locationLower === 'united states' || locationLower === 'nationwide') {
      return true;
    }

    // Reject specific metro areas that require relocation
    const rejectLocations = [
      'san francisco', 'sf', 'bay area', 'palo alto', 'mountain view',
      'new york', 'nyc', 'manhattan', 'brooklyn',
      'seattle', 'redmond', 'bellevue',
      'boston', 'cambridge',
      'austin', 'dallas', 'houston',
      'chicago', 'atlanta', 'miami',
      'los angeles', 'la', 'santa monica',
      'maplewood', 'meadows', 'hudson county' // Specific bad locations from feedback
    ];

    for (const badLocation of rejectLocations) {
      if (locationLower.includes(badLocation)) {
        return false;
      }
    }

    return false; // Default reject if we can't confirm it's remote/Denver
  }

  // New method to check if company is in target B2B tech/SaaS/fintech industries
  isTargetIndustry(content) {
    const targetIndustryTerms = [
      // Core tech/SaaS
      'saas', 'software', 'b2b', 'technology', 'tech', 'cloud', 'api',
      'platform', 'enterprise software', 'business software', 'crm',
      'cybersecurity', 'security', 'ai', 'machine learning', 'data analytics',
      'martech', 'adtech', 'devops', 'infrastructure',

      // Fintech
      'fintech', 'payments', 'blockchain', 'cryptocurrency', 'digital banking',
      'financial technology', 'compliance technology', 'regtech', 'insurtech',
      'payment processing', 'digital payments',

      // Other acceptable tech verticals
      'automation', 'workflow', 'productivity', 'collaboration',
      'analytics', 'business intelligence', 'data platform'
    ];

    return targetIndustryTerms.some(term => content.includes(term));
  }

  batchEvaluateJobs(jobs) {
    return jobs.map(job => this.evaluateJob(job))
                .sort((a, b) => {
                  // Sort by fit score, then by compensation
                  const scoreOrder = { 'Strong': 3, 'Good': 2, 'Marginal': 1, 'DISQUALIFIED': 0 };
                  if (scoreOrder[a.fitScore] !== scoreOrder[b.fitScore]) {
                    return scoreOrder[b.fitScore] - scoreOrder[a.fitScore];
                  }

                  const compOrder = { 'CONFIRMED': 3, 'FLAGGED': 2, 'UNCONFIRMED': 1, 'DISQUALIFIED': 0 };
                  return compOrder[b.compFlag] - compOrder[a.compFlag];
                });
  }
}

module.exports = JobEvaluator;