const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let changed = false;

      // Fix string | string[] errors in req.query casting
      if (content.includes('req.query')) {
        content = content.replace(/(req\.query\.\w+) as string/g, '($1 as string)');
        // A common pattern is assigning directly: const search = req.query.search
        // This is harder to regex, so we just add `as string` where it complains.
      }
      
      // Remove unused imports
      if (fullPath.includes('auth.controller.ts')) {
        content = content.replace(/import \{.*\} from '.*';\n/g, match => {
          if (match.includes('NextFunction') || match.includes('Request')) return match;
          return '';
        });
      }

      // Fix content.routes.ts authorize import
      if (fullPath.includes('content.routes.ts')) {
        content = content.replace("import { authenticate, authorize } from '../../middleware/auth';", "import { authenticate } from '../../middleware/auth';\nimport { requireAdmin } from '../../middleware/rbac';");
        content = content.replace(/authorize\('ADMIN', 'SUPER_ADMIN', 'DOCTOR'\)/g, "requireAdmin");
        content = content.replace(/authorize\('ADMIN', 'SUPER_ADMIN'\)/g, "requireAdmin");
        content = content.replace("createContentSchema", "contentSchema");
      }
      
      // Fix Prisma in health and notification
      if (fullPath.includes('health.routes.ts') || fullPath.includes('notification.routes.ts')) {
        content = content.replace(/import { prisma } from '\.\.\/\.\.\/config';/g, "import { WellnessGoal, HappinessAssessment } from '../../models';");
        content = content.replace(/prisma\.wellnessGoal/g, "WellnessGoal");
        content = content.replace(/prisma\.happinessAssessment/g, "HappinessAssessment");
        content = content.replace(/prisma\.notification/g, "Notification");
      }

      // Fix admin auth overload
      if (fullPath.includes('admin.routes.ts')) {
        content = content.replace(/import jwt from 'jsonwebtoken';/g, '');
      }

      if (content !== fs.readFileSync(fullPath, 'utf8')) {
        fs.writeFileSync(fullPath, content);
      }
    }
  }
}

processDir(path.join(__dirname, 'src/modules'));
