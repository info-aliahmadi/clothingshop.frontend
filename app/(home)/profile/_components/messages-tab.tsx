'use client';

import {motion} from 'framer-motion';
import {SupportChatPanel} from '../../_components/ecommerce/support-chat-panel';
import {staggerContainer, staggerItem} from './types';

export function MessagesTab() {
  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="space-y-6"
    >
      <motion.div variants={staggerItem}>
        <SupportChatPanel idPrefix="profile-chat" />
      </motion.div>
    </motion.div>
  );
}
