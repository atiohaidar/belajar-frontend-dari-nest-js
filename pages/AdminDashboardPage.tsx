
import React, { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';
import { Article } from '../types';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';

const AdminDashboardPage: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentArticle, setCurrentArticle] = useState<Partial<Article> | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState<Article | null>(null);

  const fetchArticles = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await apiService.getArticles();
      setArticles(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch articles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const handleOpenModal = (article: Partial<Article> | null = null) => {
    setCurrentArticle(article || { title: '', content: '' });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentArticle(null);
  };

  const handleSaveArticle = async () => {
    if (!currentArticle) return;
    try {
      if (currentArticle.id) {
        await apiService.updateArticle(currentArticle.id, { title: currentArticle.title, content: currentArticle.content });
      } else {
        await apiService.createArticle({ title: currentArticle.title || '', content: currentArticle.content || '' });
      }
      fetchArticles();
      handleCloseModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save article.');
    }
  };

  const openDeleteConfirm = (article: Article) => {
    setArticleToDelete(article);
    setIsDeleting(true);
  };

  const closeDeleteConfirm = () => {
    setArticleToDelete(null);
    setIsDeleting(false);
  };

  const handleDeleteArticle = async () => {
    if (!articleToDelete) return;
    try {
      await apiService.deleteArticle(articleToDelete.id);
      fetchArticles();
      closeDeleteConfirm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete article.');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Admin Dashboard - Manage Articles</h1>
      </div>

      {loading && <Spinner />}
      {error && <p className="text-red-500 text-center">{error}</p>}
      
      {!loading && !error && (
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-3">Title</th>
                <th scope="col" className="px-6 py-3">Author</th>
                <th scope="col" className="px-6 py-3">Created At</th>
                <th scope="col" className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {articles.map(article => (
                <tr key={article.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">{article.title}</td>
                  <td className="px-6 py-4">{article.user.username}</td>
                  <td className="px-6 py-4">{new Date(article.createdAt).toLocaleString()}</td>
                  <td className="px-6 py-4 text-right space-x-3">
                    <button onClick={() => handleOpenModal(article)} className="font-medium text-indigo-600 dark:text-indigo-500 hover:underline">Edit</button>
                    <button onClick={() => openDeleteConfirm(article)} className="font-medium text-red-600 dark:text-red-500 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && currentArticle && (
        <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={currentArticle.id ? 'Edit Article' : 'Create Article'}>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Title"
              value={currentArticle.title}
              onChange={(e) => setCurrentArticle({ ...currentArticle, title: e.target.value })}
              className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600"
            />
            <textarea
              placeholder="Content"
              value={currentArticle.content}
              onChange={(e) => setCurrentArticle({ ...currentArticle, content: e.target.value })}
              className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              rows={5}
            />
            <div className="flex justify-end space-x-2">
              <button onClick={handleCloseModal} className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-600">Cancel</button>
              <button onClick={handleSaveArticle} className="px-4 py-2 rounded bg-indigo-600 text-white">Save</button>
            </div>
          </div>
        </Modal>
      )}

      {isDeleting && articleToDelete && (
        <Modal isOpen={isDeleting} onClose={closeDeleteConfirm} title="Confirm Deletion">
          <p>Are you sure you want to delete the article "{articleToDelete.title}"?</p>
          <div className="flex justify-end space-x-2 mt-4">
            <button onClick={closeDeleteConfirm} className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-600">Cancel</button>
            <button onClick={handleDeleteArticle} className="px-4 py-2 rounded bg-red-600 text-white">Delete</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AdminDashboardPage;
