import { PrismaClient, UserStatus } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

const roles = [
  { code: 'teacher', name: '教师', description: '教师端基础权限', isSystem: true },
  { code: 'department_leader', name: '部门负责人', description: '查看和审批本部门数据', isSystem: true },
  { code: 'attendance_admin', name: '考勤管理员', description: '管理全校考勤业务', isSystem: true },
  { code: 'system_admin', name: '系统管理员', description: '管理系统账号和权限', isSystem: true },
]

async function main() {
  const seedPassword = process.env.SEED_ADMIN_PASSWORD
  if (!seedPassword) {
    throw new Error('SEED_ADMIN_PASSWORD is required when running the seed script')
  }

  const department = await prisma.department.upsert({
    where: { code: 'SYS' },
    update: { name: '系统管理组' },
    create: { code: 'SYS', name: '系统管理组' },
  })

  const savedRoles = await Promise.all(
    roles.map((role) =>
      prisma.role.upsert({
        where: { code: role.code },
        update: role,
        create: role,
      }),
    ),
  )

  const passwordHash = await hash(seedPassword, 12)
  const admin = await prisma.user.upsert({
    where: { employeeNo: 'admin' },
    update: {
      name: '系统管理员',
      departmentId: department.id,
      status: UserStatus.ACTIVE,
      passwordHash,
    },
    create: {
      employeeNo: 'admin',
      name: '系统管理员',
      departmentId: department.id,
      status: UserStatus.ACTIVE,
      passwordHash,
    },
  })

  const systemAdminRole = savedRoles.find((role) => role.code === 'system_admin')
  if (!systemAdminRole) throw new Error('system_admin role was not created')

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: admin.id, roleId: systemAdminRole.id } },
    update: {},
    create: { userId: admin.id, roleId: systemAdminRole.id },
  })

  console.log(`Seeded admin account: ${admin.employeeNo}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
