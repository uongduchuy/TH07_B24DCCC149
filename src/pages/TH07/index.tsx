import React, { useEffect, useMemo, useState } from 'react';
import {
	PageContainer,
	ProTable,
	ProColumns,
	ModalForm,
	ProFormText,
	ProFormSelect,
	ProFormTextArea,
} from '@ant-design/pro-components';
import { Button, Card, Col, Divider, Input, Modal, Pagination, Row, Space, Tag, Typography } from 'antd';

type PostStatus = 'Nháp' | 'Đã đăng';

type Post = {
	id: string;
	title: string;
	slug: string;
	summary: string;
	content: string;
	thumbnailUrl: string;
	author: string;
	tags: string[];
	status: PostStatus;
	createdAt: string;
	views: number;
};

type TagItem = {
	id: string;
	name: string;
};

const POST_KEY = 'TH07_POSTS';
const TAG_KEY = 'TH07_TAGS';

function loadData<T>(key: string, defaultValue: T): T {
	const raw = localStorage.getItem(key);
	if (!raw) return defaultValue;
	try {
		return JSON.parse(raw) as T;
	} catch {
		return defaultValue;
	}
}

function saveData<T>(key: string, data: T) {
	localStorage.setItem(key, JSON.stringify(data));
}

function genId() {
	return 'id_' + Date.now().toString() + '_' + Math.floor(Math.random() * 100000).toString();
}

function markdownToHtml(md: string) {
	let html = md;

	html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
	html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
	html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');

	html = html.replace(/\*\*(.*?)\*\*/gim, '<b>$1</b>');
	html = html.replace(/\*(.*?)\*/gim, '<i>$1</i>');

	html = html.replace(/\n/gim, '<br/>');

	return html;
}

const initTags: TagItem[] = [
	{ id: 't1', name: 'React' },
	{ id: 't2', name: 'JavaScript' },
	{ id: 't3', name: 'Backend' },
	{ id: 't4', name: 'AI' },
];

const initPosts: Post[] = [
	{
		id: 'p1',
		title: 'Học React cơ bản',
		slug: 'hoc-react-co-ban',
		summary: 'Giới thiệu ReactJS, JSX và component cơ bản.',
		content: '# React\nReact là thư viện xây dựng UI.\n\n## JSX\nJSX giúp viết HTML trong JS.',
		thumbnailUrl: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=900&q=60',
		author: 'Admin',
		tags: ['React', 'JavaScript'],
		status: 'Đã đăng',
		createdAt: '2026-04-20',
		views: 0,
	},
	{
		id: 'p2',
		title: 'NodeJS và Express',
		slug: 'nodejs-express',
		summary: 'Tổng quan NodeJS và Express framework.',
		content: '# NodeJS\nNodeJS chạy JavaScript phía server.\n\n## Express\nExpress giúp tạo API nhanh.',
		thumbnailUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=60',
		author: 'Admin',
		tags: ['Backend'],
		status: 'Đã đăng',
		createdAt: '2026-04-18',
		views: 0,
	},
	{
		id: 'p3',
		title: 'AI là gì?',
		slug: 'ai-la-gi',
		summary: 'Giới thiệu trí tuệ nhân tạo và ứng dụng thực tế.',
		content: '# AI\nAI là trí tuệ nhân tạo.\n\n## Ứng dụng\nChatbot, nhận diện khuôn mặt, xe tự lái...',
		thumbnailUrl: 'https://images.unsplash.com/photo-1677442135136-760c813a7430?auto=format&fit=crop&w=900&q=60',
		author: 'Admin',
		tags: ['AI'],
		status: 'Đã đăng',
		createdAt: '2026-04-15',
		views: 0,
	},
];

export default function TH07() {
	const [tab, setTab] = useState<'home' | 'detail' | 'about' | 'posts' | 'tags'>('home');

	const [posts, setPosts] = useState<Post[]>([]);
	const [tags, setTags] = useState<TagItem[]>([]);

	const [selectedPost, setSelectedPost] = useState<Post | null>(null);

	const [selectedTag, setSelectedTag] = useState<string>('');
	const [searchText, setSearchText] = useState('');
	const [searchDebounce, setSearchDebounce] = useState('');

	const [page, setPage] = useState(1);

	useEffect(() => {
		setPosts(loadData<Post[]>(POST_KEY, initPosts));
		setTags(loadData<TagItem[]>(TAG_KEY, initTags));
	}, []);

	function updatePosts(data: Post[]) {
		saveData(POST_KEY, data);
		setPosts(data);
	}

	function updateTags(data: TagItem[]) {
		saveData(TAG_KEY, data);
		setTags(data);
	}

	useEffect(() => {
		const timer = setTimeout(() => {
			setSearchDebounce(searchText);
		}, 300);

		return () => clearTimeout(timer);
	}, [searchText]);

	const tagOptions = useMemo(() => {
		return tags.map((t) => ({ label: t.name, value: t.name }));
	}, [tags]);

	const publishedPosts = useMemo(() => posts.filter((p) => p.status === 'Đã đăng'), [posts]);

	const filteredPosts = useMemo(() => {
		let data = [...publishedPosts];

		if (selectedTag) {
			data = data.filter((p) => p.tags.includes(selectedTag));
		}

		if (searchDebounce.trim()) {
			const kw = searchDebounce.toLowerCase();
			data = data.filter((p) => p.title.toLowerCase().includes(kw));
		}

		return data;
	}, [publishedPosts, selectedTag, searchDebounce]);

	const pageSize = 9;

	const pagePosts = useMemo(() => {
		const start = (page - 1) * pageSize;
		return filteredPosts.slice(start, start + pageSize);
	}, [filteredPosts, page]);

	const relatedPosts = useMemo(() => {
		if (!selectedPost) return [];
		return publishedPosts.filter((p) => p.id !== selectedPost.id && p.tags.some((t) => selectedPost.tags.includes(t)));
	}, [selectedPost, publishedPosts]);

	const postColumns: ProColumns<Post>[] = [
		{ title: 'Tiêu đề', dataIndex: 'title' },
		{
			title: 'Trạng thái',
			dataIndex: 'status',
			valueType: 'select',
			valueEnum: {
				Nháp: { text: 'Nháp' },
				'Đã đăng': { text: 'Đã đăng' },
			},
			render: (_, record) => (record.status === 'Đã đăng' ? <Tag color='green'>Đã đăng</Tag> : <Tag>Nháp</Tag>),
		},
		{
			title: 'Thẻ',
			dataIndex: 'tags',
			search: false,
			render: (_, record) => (
				<Space wrap>
					{record.tags.map((t) => (
						<Tag key={t}>{t}</Tag>
					))}
				</Space>
			),
		},
		{ title: 'Lượt xem', dataIndex: 'views', search: false },
		{ title: 'Ngày tạo', dataIndex: 'createdAt', search: false },
		{
			title: 'Thao tác',
			valueType: 'option',
			render: (_, record) => (
				<Space>
					<ModalForm
						title='Sửa bài viết'
						trigger={<Button type='link'>Sửa</Button>}
						initialValues={record}
						onFinish={async (values: any) => {
							const duplicateSlug = posts.some((p) => p.slug === values.slug && p.id !== record.id);
							if (duplicateSlug) {
								Modal.error({ title: 'Slug bị trùng' });
								return false;
							}

							const updated = posts.map((p) => (p.id === record.id ? { ...p, ...values } : p));
							updatePosts(updated);
							return true;
						}}
					>
						<ProFormText name='title' label='Tiêu đề' rules={[{ required: true }]} />
						<ProFormText name='slug' label='Slug' rules={[{ required: true }]} />
						<ProFormTextArea name='summary' label='Tóm tắt' rules={[{ required: true }]} />
						<ProFormTextArea name='content' label='Nội dung (Markdown)' rules={[{ required: true }]} />
						<ProFormText name='thumbnailUrl' label='Ảnh đại diện (URL)' rules={[{ required: true }]} />
						<ProFormSelect name='tags' label='Thẻ' mode='multiple' options={tagOptions} />
						<ProFormSelect
							name='status'
							label='Trạng thái'
							options={[
								{ label: 'Nháp', value: 'Nháp' },
								{ label: 'Đã đăng', value: 'Đã đăng' },
							]}
							rules={[{ required: true }]}
						/>
					</ModalForm>

					<Button
						danger
						type='link'
						onClick={() => {
							Modal.confirm({
								title: 'Xóa bài viết',
								content: `Bạn có chắc muốn xóa "${record.title}"?`,
								onOk: () => {
									updatePosts(posts.filter((p) => p.id !== record.id));
								},
							});
						}}
					>
						Xóa
					</Button>
				</Space>
			),
		},
	];

	const tagColumns: ProColumns<TagItem>[] = [
		{ title: 'Tên thẻ', dataIndex: 'name' },
		{
			title: 'Số bài viết đang dùng',
			search: false,
			render: (_, record) => posts.filter((p) => p.tags.includes(record.name)).length,
		},
		{
			title: 'Thao tác',
			valueType: 'option',
			render: (_, record) => (
				<Space>
					<ModalForm
						title='Sửa thẻ'
						trigger={<Button type='link'>Sửa</Button>}
						initialValues={record}
						onFinish={async (values: any) => {
							const duplicate = tags.some((t) => t.name === values.name && t.id !== record.id);
							if (duplicate) {
								Modal.error({ title: 'Tên thẻ bị trùng' });
								return false;
							}

							const updatedTags = tags.map((t) => (t.id === record.id ? { ...t, name: values.name } : t));

							const updatedPosts = posts.map((p) => {
								if (p.tags.includes(record.name)) {
									return { ...p, tags: p.tags.map((x) => (x === record.name ? values.name : x)) };
								}
								return p;
							});

							updateTags(updatedTags);
							updatePosts(updatedPosts);
							return true;
						}}
					>
						<ProFormText name='name' label='Tên thẻ' rules={[{ required: true }]} />
					</ModalForm>

					<Button
						danger
						type='link'
						onClick={() => {
							Modal.confirm({
								title: 'Xóa thẻ',
								content: `Bạn có chắc muốn xóa thẻ "${record.name}"?`,
								onOk: () => {
									updateTags(tags.filter((t) => t.id !== record.id));
								},
							});
						}}
					>
						Xóa
					</Button>
				</Space>
			),
		},
	];

	return (
		<PageContainer title='TH07 - Blog cá nhân'>
			<Space style={{ marginBottom: 16 }} wrap>
				<Button type={tab === 'home' ? 'primary' : 'default'} onClick={() => setTab('home')}>
					Trang chủ
				</Button>
				<Button type={tab === 'about' ? 'primary' : 'default'} onClick={() => setTab('about')}>
					Giới thiệu
				</Button>
				<Button type={tab === 'posts' ? 'primary' : 'default'} onClick={() => setTab('posts')}>
					Quản lý bài viết
				</Button>
				<Button type={tab === 'tags' ? 'primary' : 'default'} onClick={() => setTab('tags')}>
					Quản lý thẻ
				</Button>
			</Space>

			{tab === 'home' && (
				<>
					<Space direction='vertical' style={{ width: '100%', marginBottom: 16 }}>
						<Input
							placeholder='Tìm kiếm bài viết theo tiêu đề...'
							value={searchText}
							onChange={(e) => {
								setSearchText(e.target.value);
								setPage(1);
							}}
						/>

						<Space wrap>
							<Tag
								style={{ cursor: 'pointer' }}
								color={!selectedTag ? 'blue' : undefined}
								onClick={() => {
									setSelectedTag('');
									setPage(1);
								}}
							>
								Tất cả
							</Tag>

							{tags.map((t) => (
								<Tag
									key={t.id}
									style={{ cursor: 'pointer' }}
									color={selectedTag === t.name ? 'blue' : undefined}
									onClick={() => {
										setSelectedTag(t.name);
										setPage(1);
									}}
								>
									{t.name}
								</Tag>
							))}
						</Space>
					</Space>

					<Row gutter={[16, 16]}>
						{pagePosts.map((p) => (
							<Col xs={24} sm={12} md={8} key={p.id}>
								<Card
									hoverable
									cover={<img src={p.thumbnailUrl} alt='thumbnail' style={{ height: 180, objectFit: 'cover' }} />}
									onClick={() => {
										const updated = posts.map((x) => (x.id === p.id ? { ...x, views: x.views + 1 } : x));

										updatePosts(updated);

										const found = updated.find((x) => x.id === p.id) || null;
										setSelectedPost(found);
										setTab('detail');
									}}
								>
									<Typography.Title level={5}>{p.title}</Typography.Title>
									<p>{p.summary}</p>
									<p>
										<b>Ngày đăng:</b> {p.createdAt}
									</p>
									<p>
										<b>Tác giả:</b> {p.author}
									</p>

									<Space wrap>
										{p.tags.map((t) => (
											<Tag key={t}>{t}</Tag>
										))}
									</Space>
								</Card>
							</Col>
						))}
					</Row>

					<Divider />

					<Pagination current={page} pageSize={pageSize} total={filteredPosts.length} onChange={(p) => setPage(p)} />
				</>
			)}

			{tab === 'detail' && selectedPost && (
				<Card>
					<Button onClick={() => setTab('home')}>Quay lại danh sách</Button>

					<Divider />

					<img
						src={selectedPost.thumbnailUrl}
						alt='thumbnail'
						style={{ width: '100%', maxHeight: 350, objectFit: 'cover', borderRadius: 8 }}
					/>

					<Typography.Title level={3} style={{ marginTop: 16 }}>
						{selectedPost.title}
					</Typography.Title>

					<p>
						<b>Tác giả:</b> {selectedPost.author}
					</p>
					<p>
						<b>Ngày đăng:</b> {selectedPost.createdAt}
					</p>
					<p>
						<b>Lượt xem:</b> {selectedPost.views}
					</p>

					<Space wrap style={{ marginBottom: 12 }}>
						{selectedPost.tags.map((t) => (
							<Tag key={t}>{t}</Tag>
						))}
					</Space>

					<Divider />

					<div dangerouslySetInnerHTML={{ __html: markdownToHtml(selectedPost.content) }} />

					<Divider />

					<Typography.Title level={4}>Bài viết liên quan</Typography.Title>

					{relatedPosts.length === 0 ? (
						<p>Không có bài viết liên quan</p>
					) : (
						relatedPosts.map((p) => (
							<Card
								key={p.id}
								hoverable
								style={{ marginBottom: 12 }}
								onClick={() => {
									const updated = posts.map((x) => (x.id === p.id ? { ...x, views: x.views + 1 } : x));

									updatePosts(updated);

									const found = updated.find((x) => x.id === p.id) || null;
									setSelectedPost(found);
								}}
							>
								<b>{p.title}</b>
								<p>{p.summary}</p>
							</Card>
						))
					)}
				</Card>
			)}

			{tab === 'about' && (
				<Card>
					<Typography.Title level={3}>Giới thiệu</Typography.Title>

					<img
						src='https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=60'
						alt='avatar'
						style={{ width: 160, borderRadius: 10, marginBottom: 12 }}
					/>

					<p>
						<b>Tên:</b> Admin
					</p>
					<p>
						<b>Tiểu sử:</b> Sinh viên năm 2 yêu thích lập trình web.
					</p>
					<p>
						<b>Kỹ năng:</b> HTML, CSS, JavaScript, ReactJS
					</p>
					<p>
						<b>Liên kết:</b> facebook.com | github.com
					</p>
				</Card>
			)}

			{tab === 'posts' && (
				<ProTable<Post>
					rowKey='id'
					columns={postColumns}
					dataSource={posts}
					pagination={{ pageSize: 5 }}
					search={{ labelWidth: 'auto' }}
					headerTitle='Quản lý bài viết'
					toolBarRender={() => [
						<ModalForm
							key='addPost'
							title='Thêm bài viết'
							trigger={<Button type='primary'>+ Thêm bài viết</Button>}
							onFinish={async (values: any) => {
								const duplicateSlug = posts.some((p) => p.slug === values.slug);
								if (duplicateSlug) {
									Modal.error({ title: 'Slug bị trùng' });
									return false;
								}

								const newPost: Post = {
									id: genId(),
									title: values.title,
									slug: values.slug,
									summary: values.summary,
									content: values.content,
									thumbnailUrl: values.thumbnailUrl,
									author: 'Admin',
									tags: values.tags || [],
									status: values.status,
									createdAt: new Date().toISOString().slice(0, 10),
									views: 0,
								};

								updatePosts([newPost, ...posts]);
								return true;
							}}
						>
							<ProFormText name='title' label='Tiêu đề' rules={[{ required: true }]} />
							<ProFormText name='slug' label='Slug' rules={[{ required: true }]} />
							<ProFormTextArea name='summary' label='Tóm tắt' rules={[{ required: true }]} />
							<ProFormTextArea name='content' label='Nội dung (Markdown)' rules={[{ required: true }]} />
							<ProFormText name='thumbnailUrl' label='Ảnh đại diện (URL)' rules={[{ required: true }]} />
							<ProFormSelect name='tags' label='Thẻ' mode='multiple' options={tagOptions} />
							<ProFormSelect
								name='status'
								label='Trạng thái'
								options={[
									{ label: 'Nháp', value: 'Nháp' },
									{ label: 'Đã đăng', value: 'Đã đăng' },
								]}
								rules={[{ required: true }]}
							/>
						</ModalForm>,
					]}
				/>
			)}

			{tab === 'tags' && (
				<ProTable<TagItem>
					rowKey='id'
					columns={tagColumns}
					dataSource={tags}
					pagination={{ pageSize: 5 }}
					search={false}
					headerTitle='Quản lý thẻ'
					toolBarRender={() => [
						<ModalForm
							key='addTag'
							title='Thêm thẻ'
							trigger={<Button type='primary'>+ Thêm thẻ</Button>}
							onFinish={async (values: any) => {
								const duplicate = tags.some((t) => t.name === values.name);
								if (duplicate) {
									Modal.error({ title: 'Tên thẻ bị trùng' });
									return false;
								}

								updateTags([...tags, { id: genId(), name: values.name }]);
								return true;
							}}
						>
							<ProFormText name='name' label='Tên thẻ' rules={[{ required: true }]} />
						</ModalForm>,
					]}
				/>
			)}
		</PageContainer>
	);
}
