<?php

namespace Database\Seeders;

use App\Models\Skill;
use Illuminate\Database\Seeder;

/**
 * Idempotent skill list for job/candidate taxonomy. Safe to re-run:
 * php artisan db:seed --class=SkillTaxonomySeeder
 */
class SkillTaxonomySeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->skillNames() as $name) {
            $trimmed = trim($name);
            if ($trimmed === '') {
                continue;
            }
            Skill::findOrCreateByName($trimmed);
        }
    }

    /** @return list<string> */
    private function skillNames(): array
    {
        return [
            // Software & IT
            'PHP', 'Laravel', 'React', 'TypeScript', 'JavaScript', 'Node.js', 'Vue.js', 'Angular',
            'Python', 'Java', 'Spring Boot', 'Go', 'Ruby on Rails', 'Swift', 'Kotlin',
            'PostgreSQL', 'MySQL', 'MongoDB', 'SQL', 'GraphQL', 'REST APIs',
            'Tailwind CSS', 'AWS', 'Azure', 'Google Cloud', 'DevOps', 'Docker', 'Kubernetes',
            'Git', 'CI/CD', 'Cybersecurity', 'Penetration Testing', 'Network Administration',
            'Help Desk Support', 'Technical Writing', 'Machine Learning', 'Data Engineering',
            'Product Management', 'UI Design', 'UX Research', 'Agile Delivery', 'Scrum',

            // Accounting & finance
            'Financial Accounting', 'Management Accounting', 'Bookkeeping', 'QuickBooks', 'Xero',
            'GAAP', 'IFRS', 'Tax Preparation', 'Payroll Administration', 'Accounts Payable',
            'Accounts Receivable', 'Financial Auditing', 'Budgeting & Forecasting', 'Cost Accounting',
            'SAP FI', 'Corporate Finance', 'Excel for Finance', 'Financial Modeling',

            // Healthcare
            'Patient Care', 'Registered Nursing', 'Clinical Documentation', 'HIPAA Compliance',
            'Medical Coding', 'Medical Billing', 'Health Insurance', 'Public Health',
            'Pharmacy Practice', 'Laboratory Techniques', 'First Aid & CPR', 'EMR / EHR Systems',
            'Medical Terminology', 'Care Coordination',

            // Skilled trades & construction
            'Residential Electrical', 'Commercial Electrical', 'Industrial Electrical',
            'NEC Code Compliance', 'Blueprint Reading', 'HVAC Installation', 'Plumbing',
            'Carpentry', 'Framing', 'Welding', 'Construction Safety (OSHA)', 'Masonry',
            'Heavy Equipment Operation',

            // Operations, admin & HR
            'Project Management', 'Office Administration', 'Customer Service', 'Supply Chain',
            'Logistics Coordination', 'Quality Assurance (Manufacturing)', 'Inventory Management',
            'HR Administration', 'Recruiting', 'Procurement',

            // Sales & marketing
            'Sales', 'Business Development', 'Digital Marketing', 'Social Media Marketing',
            'Content Marketing', 'SEO', 'Brand Management',

            // Education & legal
            'Teaching', 'Curriculum Development', 'Legal Research', 'Paralegal Support',

            // Other professional
            'Graphic Design', 'Video Editing', 'Photography', 'Event Planning', 'Real Estate Sales',
            'Hospitality Management', 'Food Safety', 'Automotive Repair', 'Agriculture',
        ];
    }
}
