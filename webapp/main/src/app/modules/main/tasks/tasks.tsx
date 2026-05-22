import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useHistory, useRouteMatch } from 'react-router-dom';
// import { atom, useRecoilState } from 'recoil';
import TaskRoutes from './routes';

//import img02 from '/assets/index/02.png';
//import img03 from '/assets/index/03.png';

const processKeys = [
  /*'repair_process', // 维修申请流程
  'repair_confirm_process', // 维修申请确认流程
  'check_process', // 考核流程
  'approve_process', // 住房保障审批流程*/
];
const processNames = {
  /*[processKeys[0]]: '维修申请',
  [processKeys[1]]: '维修申请',
  [processKeys[2]]: '绩效考核',
  [processKeys[3]]: '住房保障',*/
};
const getTasks = async () => {
  const tasks = [];
  const count = {};
  for (let i = 0; i < processKeys.length; i++) {
    const res = await axios.post(`workflow/api/tasks/${processKeys[i]}`);
    if (res.data) {
      res.data.forEach(t => {
        t.processKey = processKeys[i];
        tasks.push(t);
      });
      count[processKeys[i]] = res.data.length;
    } else {
      count[processKeys[i]] = 0;
    }
  }
  return { tasks, count };
};

/*const reloadState = atom({
  key: 'main-tasks-reload',
  default: 0,
});*/

/*export const useTasks = () => {
  const [reload, setReload] = useRecoilState(reloadState);
  return {
    reloadFlag: reload,
    reload: () => setReload(reload + 1),
  };
};*/

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const history = useHistory();
  const match = useRouteMatch();
  // const { reloadFlag } = useTasks();
  const [count, setCount] = useState<any>({});

  useEffect(
    () => {
      getTasks().then(t => {
        setTasks(t.tasks);
        setCount(t.count);
      });
    },
    [
      /*reloadFlag*/
    ]
  );

  // 定时获取任务
  useEffect(() => {
    const itv = setInterval(() => {
      getTasks().then(t => {
        setTasks(t.tasks);
        setCount(t.count);
      });
    }, 60000);
    return () => clearInterval(itv);
  }, []);

  const onTaskClick = task => {
    history.push(`${match.url}/${task.processKey.replace('_process', '')}/${task.businessId}/detail?from=${match.url}`, task);
  };

  const Cards = useMemo(() => {
    const li = (pk, idx) => (
      <li className="li-count" key={pk}>
        <span>{processNames[pk]}</span>
        <i>{count[pk]}</i>
      </li>
    );
    const cards = processKeys.filter(pk => count[pk] > 0).map(li);
    if (cards.length % 2 === 1) {
      // 单数补充一个空的
      cards.push(li(processKeys.filter(pk => count[pk] === 0)[0], 1));
    }
    return cards;
  }, [count]);

  return (
    <>
      <ul className="ul-tasks clearfix">
        {Cards}
        {tasks.map((task, idx) => (
          <li key={task.taskId} className={`li-${idx % 3}`}>
            <a onClick={() => onTaskClick(task)}>{task.processTitle ? task.processTitle : task.taskName}</a>
          </li>
        ))}
      </ul>
      <TaskRoutes match={match} />
    </>
  );
};

export default Tasks;
