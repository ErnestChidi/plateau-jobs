<?php

namespace Database\Seeders;

use App\Models\Application;
use App\Models\ApplicationStageHistory;
use App\Models\CandidateProfile;
use App\Models\Category;
use App\Models\Company;
use App\Models\Interview;
use App\Models\InterviewPrepArticle;
use App\Models\JobPosting;
use App\Models\Offer;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['candidate', 'employer', 'admin', 'super_admin'] as $role) {
            Role::firstOrCreate(['name' => $role, 'guard_name' => 'web']);
        }

        $categoryRows = [
            ['name' => 'Engineering', 'slug' => 'engineering'],
            ['name' => 'Design', 'slug' => 'design'],
            ['name' => 'Product', 'slug' => 'product'],
            ['name' => 'Data', 'slug' => 'data'],
            ['name' => 'Accounting & Finance', 'slug' => 'accounting-finance'],
            ['name' => 'Healthcare', 'slug' => 'healthcare'],
            ['name' => 'Skilled Trades', 'slug' => 'skilled-trades'],
            ['name' => 'Operations & Admin', 'slug' => 'operations-admin'],
            ['name' => 'Sales & Marketing', 'slug' => 'sales-marketing'],
        ];
        $categories = collect($categoryRows)->map(fn ($c) => Category::firstOrCreate(
            ['slug' => $c['slug']],
            ['name' => $c['name']]
        ));

        $this->call(SkillTaxonomySeeder::class);
        $skills = Skill::orderBy('name')->get();

        $admin = User::create([
            'name' => 'Plateau Admin',
            'email' => 'admin@plateaujobs.test',
            'password' => Hash::make('password'),
        ]);
        $admin->syncRoles(['super_admin']);

        $employer1 = User::create([
            'name' => 'Sarah Chen',
            'email' => 'sarah@nextech.test',
            'password' => Hash::make('password'),
        ]);
        $employer1->assignRole('employer');

        $company1 = Company::create([
            'user_id' => $employer1->id,
            'name' => 'NexTech Labs',
            'slug' => 'nextech-labs',
            'description' => 'Building intelligent workforce products for modern teams.',
            'website' => 'https://nextech.example.com',
            'location' => 'Jos, Nigeria',
        ]);

        $employer2 = User::create([
            'name' => 'James Okoro',
            'email' => 'james@horizon.test',
            'password' => Hash::make('password'),
        ]);
        $employer2->assignRole('employer');

        $company2 = Company::create([
            'user_id' => $employer2->id,
            'name' => 'Horizon Ventures',
            'slug' => 'horizon-ventures',
            'description' => 'Venture-backed SaaS studio focused on talent platforms.',
            'website' => 'https://horizon.example.com',
            'location' => 'Abuja, Nigeria',
        ]);

        $jobDefs = [
            ['company' => $company1, 'cat' => 'engineering', 'title' => 'Senior Laravel Engineer', 'loc' => 'Remote', 'remote' => 'remote', 'min_exp' => 4, 'smin' => 90000, 'smax' => 130000, 'skills' => ['Laravel', 'PHP', 'PostgreSQL', 'AWS']],
            ['company' => $company1, 'cat' => 'engineering', 'title' => 'Full Stack Developer (React + Laravel)', 'loc' => 'Hybrid — Lagos', 'remote' => 'hybrid', 'min_exp' => 2, 'smin' => 65000, 'smax' => 95000, 'skills' => ['React', 'TypeScript', 'Laravel', 'Tailwind CSS']],
            ['company' => $company1, 'cat' => 'product', 'title' => 'Product Manager — Talent', 'loc' => 'Remote', 'remote' => 'flexible', 'min_exp' => 3, 'smin' => 80000, 'smax' => 115000, 'skills' => ['Product Management', 'TypeScript']],
            ['company' => $company1, 'cat' => 'data', 'title' => 'Data Engineer', 'loc' => 'Jos, Nigeria', 'remote' => 'onsite', 'min_exp' => 2, 'smin' => 55000, 'smax' => 78000, 'skills' => ['Python', 'PostgreSQL', 'AWS']],
            ['company' => $company2, 'cat' => 'engineering', 'title' => 'Frontend Engineer', 'loc' => 'Remote', 'remote' => 'remote', 'min_exp' => 3, 'smin' => 70000, 'smax' => 105000, 'skills' => ['React', 'TypeScript', 'Tailwind CSS']],
            ['company' => $company2, 'cat' => 'design', 'title' => 'Product Designer', 'loc' => 'Remote', 'remote' => 'remote', 'min_exp' => 2, 'smin' => 60000, 'smax' => 88000, 'skills' => ['UI Design', 'React']],
            ['company' => $company2, 'cat' => 'engineering', 'title' => 'DevOps Engineer', 'loc' => 'Abuja, Nigeria', 'remote' => 'hybrid', 'min_exp' => 3, 'smin' => 72000, 'smax' => 102000, 'skills' => ['DevOps', 'AWS', 'PostgreSQL']],
            ['company' => $company2, 'cat' => 'data', 'title' => 'ML Engineer', 'loc' => 'Remote', 'remote' => 'remote', 'min_exp' => 4, 'smin' => 95000, 'smax' => 140000, 'skills' => ['Machine Learning', 'Python', 'AWS']],
            ['company' => $company1, 'cat' => 'engineering', 'title' => 'Junior Backend Developer', 'loc' => 'Remote', 'remote' => 'remote', 'min_exp' => 0, 'smin' => 45000, 'smax' => 62000, 'skills' => ['PHP', 'Laravel', 'PostgreSQL']],
            ['company' => $company2, 'cat' => 'product', 'title' => 'Associate PM', 'loc' => 'Lagos, Nigeria', 'remote' => 'hybrid', 'min_exp' => 1, 'smin' => 48000, 'smax' => 65000, 'skills' => ['Product Management']],
            ['company' => $company1, 'cat' => 'accounting-finance', 'title' => 'Staff Accountant', 'loc' => 'Jos, Nigeria', 'remote' => 'hybrid', 'min_exp' => 2, 'smin' => 42000, 'smax' => 58000, 'skills' => ['Financial Accounting', 'QuickBooks', 'Excel for Finance', 'Tax Preparation']],
            ['company' => $company2, 'cat' => 'healthcare', 'title' => 'Registered Nurse — Outpatient', 'loc' => 'Abuja, Nigeria', 'remote' => 'onsite', 'min_exp' => 3, 'smin' => 50000, 'smax' => 72000, 'skills' => ['Registered Nursing', 'Patient Care', 'Clinical Documentation', 'EMR / EHR Systems']],
            ['company' => $company1, 'cat' => 'skilled-trades', 'title' => 'Licensed Electrician', 'loc' => 'Lagos, Nigeria', 'remote' => 'onsite', 'min_exp' => 4, 'smin' => 38000, 'smax' => 55000, 'skills' => ['Commercial Electrical', 'Residential Electrical', 'NEC Code Compliance', 'Blueprint Reading']],
        ];

        $jobs = collect();
        foreach ($jobDefs as $def) {
            $cat = $categories->firstWhere('slug', $def['cat']);
            $slug = Str::slug($def['title']).'-'.Str::lower(Str::random(5));
            $job = JobPosting::create([
                'company_id' => $def['company']->id,
                'category_id' => $cat->id,
                'title' => $def['title'],
                'slug' => $slug,
                'description' => "Join {$def['company']->name} to shape the future of work. We value ownership, craft, and collaboration.\n\nResponsibilities include shipping features, mentoring peers, and partnering with product and design.",
                'employment_type' => 'full_time',
                'location' => $def['loc'],
                'salary_min' => $def['smin'],
                'salary_max' => $def['smax'],
                'remote_policy' => $def['remote'],
                'min_years_experience' => $def['min_exp'],
                'status' => 'published',
                'published_at' => now()->subDays(random_int(1, 30)),
            ]);
            $skillSync = [];
            foreach ($def['skills'] as $name) {
                $s = $skills->firstWhere('name', $name);
                if ($s) {
                    $skillSync[$s->id] = ['required' => true];
                }
            }
            $job->skills()->sync($skillSync);
            $jobs->push($job);
        }

        $candidates = [
            ['name' => 'Amina Bello', 'email' => 'amina@candidate.test', 'headline' => 'Full stack engineer', 'loc' => 'Jos, Nigeria', 'exp' => 4, 'smin' => 80000, 'smax' => 120000, 'remote' => 'remote', 'skill_names' => ['Laravel', 'PHP', 'React', 'TypeScript', 'PostgreSQL']],
            ['name' => 'David Okafor', 'email' => 'david@candidate.test', 'headline' => 'Frontend specialist', 'loc' => 'Lagos, Nigeria', 'exp' => 3, 'smin' => 70000, 'smax' => 100000, 'remote' => 'hybrid', 'skill_names' => ['React', 'TypeScript', 'Tailwind CSS', 'UI Design']],
            ['name' => 'Chioma Eze', 'email' => 'chioma@candidate.test', 'headline' => 'Product leader', 'loc' => 'Remote', 'exp' => 5, 'smin' => 95000, 'smax' => 130000, 'remote' => 'flexible', 'skill_names' => ['Product Management', 'TypeScript']],
            ['name' => 'Ibrahim Musa', 'email' => 'ibrahim@candidate.test', 'headline' => 'Data & ML', 'loc' => 'Abuja, Nigeria', 'exp' => 3, 'smin' => 75000, 'smax' => 110000, 'remote' => 'remote', 'skill_names' => ['Python', 'Machine Learning', 'PostgreSQL', 'AWS']],
            ['name' => 'Grace Nwosu', 'email' => 'grace@candidate.test', 'headline' => 'DevOps', 'loc' => 'Remote', 'exp' => 4, 'smin' => 82000, 'smax' => 118000, 'remote' => 'remote', 'skill_names' => ['DevOps', 'AWS', 'PostgreSQL', 'Laravel']],
        ];

        $candidateUsers = collect();
        foreach ($candidates as $c) {
            $u = User::create([
                'name' => $c['name'],
                'email' => $c['email'],
                'password' => Hash::make('password'),
            ]);
            $u->assignRole('candidate');
            $profile = CandidateProfile::create([
                'user_id' => $u->id,
                'headline' => $c['headline'],
                'bio' => 'Experienced professional passionate about high-impact products and teams.',
                'years_experience' => $c['exp'],
                'location' => $c['loc'],
                'salary_expectation_min' => $c['smin'],
                'salary_expectation_max' => $c['smax'],
                'remote_preference' => $c['remote'],
            ]);
            $sync = [];
            foreach ($c['skill_names'] as $name) {
                $s = $skills->firstWhere('name', $name);
                if ($s) {
                    $sync[$s->id] = ['proficiency' => 'advanced'];
                }
            }
            $profile->skills()->sync($sync);
            $profile->recalculateCompletion();
            $candidateUsers->push($u);
        }

        $j0 = $jobs[0];
        $j1 = $jobs[1];
        $j2 = $jobs[4];
        $c0 = $candidateUsers[0];
        $c1 = $candidateUsers[1];
        $c2 = $candidateUsers[2];

        $app1 = Application::create([
            'job_id' => $j0->id,
            'candidate_user_id' => $c0->id,
            'status' => 'interview',
            'match_score' => 88.5,
            'match_breakdown' => ['skills' => 90, 'experience' => 85],
        ]);
        ApplicationStageHistory::create(['application_id' => $app1->id, 'from_status' => null, 'to_status' => 'applied', 'actor_user_id' => $c0->id, 'note' => 'Applied']);
        ApplicationStageHistory::create(['application_id' => $app1->id, 'from_status' => 'applied', 'to_status' => 'reviewing', 'actor_user_id' => $employer1->id, 'note' => null]);
        ApplicationStageHistory::create(['application_id' => $app1->id, 'from_status' => 'reviewing', 'to_status' => 'interview', 'actor_user_id' => $employer1->id, 'note' => 'Interview scheduled']);
        Interview::create([
            'application_id' => $app1->id,
            'scheduled_at' => now()->addDays(3),
            'duration_minutes' => 45,
            'type' => 'video',
            'location_or_link' => 'https://meet.example.com/plateau-1',
            'status' => 'scheduled',
        ]);

        $app2 = Application::create([
            'job_id' => $j1->id,
            'candidate_user_id' => $c0->id,
            'status' => 'offer',
            'match_score' => 82.0,
            'match_breakdown' => ['skills' => 80, 'experience' => 85],
        ]);
        ApplicationStageHistory::create(['application_id' => $app2->id, 'from_status' => null, 'to_status' => 'applied', 'actor_user_id' => $c0->id, 'note' => null]);
        Offer::create([
            'application_id' => $app2->id,
            'salary_amount' => 92000,
            'compensation_summary' => 'Base + equity',
            'start_date' => now()->addMonth(),
            'status' => 'pending',
            'message' => 'We would love to have you on the team.',
        ]);

        Application::create([
            'job_id' => $j1->id,
            'candidate_user_id' => $c1->id,
            'status' => 'shortlisted',
            'match_score' => 79.0,
            'match_breakdown' => ['skills' => 85, 'experience' => 75],
        ]);

        Application::create([
            'job_id' => $jobs[5]->id,
            'candidate_user_id' => $c1->id,
            'status' => 'rejected',
            'match_score' => 62.0,
            'match_breakdown' => ['skills' => 60, 'experience' => 65],
        ]);

        Application::create([
            'job_id' => $jobs[7]->id,
            'candidate_user_id' => $c2->id,
            'status' => 'reviewing',
            'match_score' => 71.0,
            'match_breakdown' => ['skills' => 70, 'experience' => 72],
        ]);

        foreach ([
            ['title' => 'STAR method in practice', 'slug' => 'star-method', 'excerpt' => 'Structure behavioral answers with Situation, Task, Action, Result.', 'body' => "## STAR\n\nUse concise stories. Quantify impact where possible.", 'category' => 'Behavioral'],
            ['title' => 'System design interview tips', 'slug' => 'system-design-tips', 'excerpt' => 'Clarify requirements, sketch components, discuss trade-offs.', 'body' => "## Flow\n\n1. Clarify scale\n2. Data model\n3. APIs\n4. Scaling paths", 'category' => 'Technical'],
            ['title' => 'Negotiating your offer', 'slug' => 'negotiating-offers', 'excerpt' => 'Research bands, anchor politely, consider total comp.', 'body' => 'Prepare your range and practice the conversation calmly.', 'category' => 'Offers'],
        ] as $i => $a) {
            InterviewPrepArticle::create([
                ...$a,
                'sort_order' => $i,
                'is_published' => true,
            ]);
        }
    }
}
