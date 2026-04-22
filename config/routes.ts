export default [
	{
		path: '/user',
		layout: false,
		routes: [
			{
				path: '/user/login',
				layout: false,
				name: 'login',
				component: './user/Login',
			},
			{
				path: '/user',
				redirect: '/user/login',
			},
		],
	},

	///////////////////////////////////
	// DEFAULT MENU
	{
		path: '/dashboard',
		name: 'Dashboard',
		component: './TrangChu',
		icon: 'HomeOutlined',
	},
	{
		path: '/gioi-thieu',
		name: 'About',
		component: './TienIch/GioiThieu',
		hideInMenu: true,
	},
	{
		path: '/random-user',
		name: 'RandomUser',
		component: './RandomUser',
		icon: 'ArrowsAltOutlined',
	},
	{
		path: '/todo-list',
		name: 'TodoList',
		icon: 'OrderedListOutlined',
		component: './TodoList',
	},
	{
		path: '/so-van-bang',
		name: 'TH04: Quản lý sổ',
		icon: 'book',
		component: './SoVanBang',
	},
	{
		path: '/th05',
		name: 'TH05: Quản lý CLB',
		icon: 'TeamOutlined',
		component: './TH05',
	},
	{
		path: '/th06',
		name: 'TH06: Lập kế hoạch du lịch',
		icon: 'global',
		component: './TH06',
	},
	{
		path: '/ktgk',
		name: 'KTGK: Quản lý đơn hàng',
		icon: 'shopping',
		component: './KTGK',
	},
	{
		path: '/th07',
		name: 'TH07: Blog cá nhân',
		icon: 'ReadOutlined',
		component: './TH07',
	},
	{
		path: '/notification',
		routes: [
			{
				path: './subscribe',
				exact: true,
				component: './ThongBao/Subscribe',
			},
			{
				path: './check',
				exact: true,
				component: './ThongBao/Check',
			},
			{
				path: './',
				exact: true,
				component: './ThongBao/NotifOneSignal',
			},
		],
		layout: false,
		hideInMenu: true,
	},

	{
		path: '/',
	},
	{
		path: '/403',
		component: './exception/403/403Page',
		layout: false,
	},
	{
		path: '/hold-on',
		component: './exception/DangCapNhat',
		layout: false,
	},
	{
		component: './exception/404',
	},
];
