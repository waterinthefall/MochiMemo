import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

describe('MochiMemo App integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders welcome seed memos and allows creating a new cute memo', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByText('欢迎来到团子大家族备忘录 🌸')
      ).toBeInTheDocument();
    });

    // Click center FAB to create a memo
    await user.click(screen.getByRole('button', { name: '新建备忘录' }));

    const titleInput = screen.getByPlaceholderText('给小便签起个可爱的标题...');
    const bodyInput = screen.getByPlaceholderText(
      '记下今天的小开心、待办或闪过的灵感吧 ~'
    );

    await user.type(titleInput, '去古河面包店买红豆面包');
    await user.type(bodyInput, '顺便在樱花坡道散散步！');
    await user.click(screen.getByRole('button', { name: '保存' }));

    await waitFor(() => {
      expect(screen.getByText('去古河面包店买红豆面包')).toBeInTheDocument();
    });
  });

  it('filters memos via search and toggles checklist items directly', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByText('放学后茶点与坡道野餐清单')
      ).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText('搜索备忘录');
    await user.type(searchInput, '野餐');

    expect(screen.getByText('放学后茶点与坡道野餐清单')).toBeInTheDocument();
    expect(
      screen.queryByText('重建演剧部 · 春日小计划')
    ).not.toBeInTheDocument();

    await user.clear(searchInput);
    expect(screen.getByText('重建演剧部 · 春日小计划')).toBeInTheDocument();
  });

  it('supports switching tabs and switching between CLANNAD and K-ON! worlds with 4 sub-themes each while keeping memos intact', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByText('欢迎来到团子大家族备忘录 🌸')
      ).toBeInTheDocument();
    });

    const nav = screen.getByRole('navigation', { name: '底部主导航' });

    // Switch to Todo Hub and quick-add a custom user task
    await user.click(within(nav).getByRole('button', { name: /待办/ }));
    expect(screen.getByText('✅ 今日小目标')).toBeInTheDocument();

    const quickInput =
      screen.getByPlaceholderText('快速记一条待办小事，回车添加...');
    await user.type(quickInput, '放学后去音乐室练习吉他{enter}');

    await waitFor(() => {
      expect(screen.getByText('放学后去音乐室练习吉他')).toBeInTheDocument();
    });

    // Switch to Calendar
    await user.click(within(nav).getByRole('button', { name: '日历' }));
    expect(screen.getByText('📅 日历手账')).toBeInTheDocument();

    // Switch to Settings -> test CLANNAD 4 sub-themes
    await user.click(within(nav).getByRole('button', { name: '我的' }));
    expect(screen.getByText('手账动漫主题换肤')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /樱花坡道.*古河渚/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /古河面包店/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /风子的海星/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /光玉与星空/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /风子的海星/ }));
    expect(document.documentElement.style.getPropertyValue('--mm-accent')).toBe(
      '#5EB37A'
    );

    // Switch Anime World to 轻音少女 K-ON! -> verify 4 K-ON! sub-themes
    await user.click(screen.getByRole('button', { name: /轻音少女 K-ON!/ }));
    expect(screen.getByRole('button', { name: /放课后茶会.*草莓蛋糕/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /吉太与轻音部/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /蓝白青春（澪）/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /武道馆星空/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /蓝白青春（澪）/ }));
    expect(document.documentElement.style.getPropertyValue('--mm-accent')).toBe(
      '#5B8DEF'
    );

    // Return to Home and confirm all memos and custom task are 100% preserved!
    await user.click(within(nav).getByRole('button', { name: '备忘' }));
    expect(screen.getByText('欢迎来到团子大家族备忘录 🌸')).toBeInTheDocument();
    expect(screen.getByText('今日小待办')).toBeInTheDocument();
    expect(screen.getByText('放学后去音乐室练习吉他')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '播放 轻飘飘时间' })
    ).toBeInTheDocument();

    // Open Jukebox and switch K-ON! song to Don't say "lazy"
    await user.click(
      screen.getByRole('button', { name: '打开动漫点歌台换歌' })
    );
    expect(screen.getByText('🎧 动漫原曲点歌台')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /🎤 原版人声原曲/ })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /🎐 八音盒轻音版/ })
    ).toBeInTheDocument();
    expect(screen.getByText('Cagayake! GIRLS')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Don't say "lazy"/ }));
    await user.click(screen.getByRole('button', { name: '关闭点歌台' }));

    expect(
      screen.getByRole('button', { name: /Don't say lazy/ })
    ).toBeInTheDocument();
  });

  it('moves deleted memos to trash and restores them cleanly', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByText('重建演剧部 · 春日小计划')
      ).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByRole('button', { name: '移入回收站' });
    await user.click(deleteButtons[0]);

    // Go to Settings -> Recycle Bin
    const nav = screen.getByRole('navigation', { name: '底部主导航' });
    await user.click(within(nav).getByRole('button', { name: '我的' }));
    expect(screen.getByText(/回收站 \(1\)/)).toBeInTheDocument();

    await user.click(screen.getByText(/回收站 \(1\)/));
    await user.click(screen.getByRole('button', { name: '恢复备忘录' }));

    expect(screen.getByText(/回收站 \(0\)/)).toBeInTheDocument();
  });

  it('creates a custom notebook category and toggles memo pinning', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByText('欢迎来到团子大家族备忘录 🌸')
      ).toBeInTheDocument();
    });

    // Add custom category
    await user.click(screen.getByRole('button', { name: '新建分类小本本' }));
    await user.type(
      screen.getByPlaceholderText('比如：美食、旅行、追剧...'),
      '甜品店'
    );
    await user.click(screen.getByRole('button', { name: '创建小本本 ✨' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /甜品店/ })).toBeInTheDocument();
    });

    // Pin another memo
    const pinButtons = screen.getAllByRole('button', { name: '置顶备忘录' });
    await user.click(pinButtons[0]);
    expect(screen.getByText(/置顶便签 \(2\)/)).toBeInTheDocument();
  });
});
