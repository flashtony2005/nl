import { library } from '@fortawesome/fontawesome-svg-core';

import { faPlus } from '@fortawesome/free-solid-svg-icons/faPlus';
import { faPlusSquare } from '@fortawesome/free-solid-svg-icons/faPlusSquare';
import { faCheck } from '@fortawesome/free-solid-svg-icons/faCheck';
import { faEdit } from '@fortawesome/free-solid-svg-icons/faEdit';
import { faCheckSquare } from '@fortawesome/free-solid-svg-icons/faCheckSquare';
import { faExclamationTriangle } from '@fortawesome/free-solid-svg-icons/faExclamationTriangle';
import { faExclamationCircle } from '@fortawesome/free-solid-svg-icons/faExclamationCircle';
import { faUser } from '@fortawesome/free-solid-svg-icons/faUser';
import { faLock } from '@fortawesome/free-solid-svg-icons/faLock';
import { faKey } from '@fortawesome/free-solid-svg-icons/faKey';
import { faInfoCircle } from '@fortawesome/free-solid-svg-icons/faInfoCircle';
import { faRedo } from '@fortawesome/free-solid-svg-icons/faRedo';
import { faUndo } from '@fortawesome/free-solid-svg-icons/faUndo';
import { faFileImport } from '@fortawesome/free-solid-svg-icons/faFileImport';
import { faFileExport } from '@fortawesome/free-solid-svg-icons/faFileExport';

import { loadIcons as reactInfosysLoadIcon } from 'react-infosys';

export const loadIcons = () => {
  reactInfosysLoadIcon();
  library.add(
    faPlus,
    faPlusSquare,
    faCheck,
    faEdit,
    faCheckSquare,
    faExclamationTriangle,
    faExclamationCircle,
    faUser,
    faLock,
    faKey,
    faInfoCircle,
    faRedo,
    faUndo,
    faFileImport,
    faFileExport
  );
};
