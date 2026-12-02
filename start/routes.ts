import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

const AuthController = () => import('#controllers/auth_controller')
const PagesController = () => import('#controllers/pages_controller')
const BlocksController = () => import('#controllers/blocks_controller')

router.get('/', async ({ inertia }) => inertia.render('home'))

router.get('/register', [AuthController, 'showRegister']).use(middleware.guest())
router.post('/register', [AuthController, 'register']).use(middleware.guest())
router.get('/login', [AuthController, 'showLogin']).use(middleware.guest())
router.post('/login', [AuthController, 'login']).use(middleware.guest())
router.post('/logout', [AuthController, 'logout']).use(middleware.auth())

router
  .group(() => {
    router.get('/app', [PagesController, 'index'])
    router.post('/app/pages', [PagesController, 'store'])
    router.get('/app/pages/:id', [PagesController, 'show'])
    router.patch('/app/pages/:id', [PagesController, 'update'])
    router.delete('/app/pages/:id', [PagesController, 'destroy'])
    router.post('/app/pages/:pageId/blocks', [BlocksController, 'store'])
    router.patch('/app/blocks/:id', [BlocksController, 'update'])
    router.delete('/app/blocks/:id', [BlocksController, 'destroy'])
  })
  .use(middleware.auth())
