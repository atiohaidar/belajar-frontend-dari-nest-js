
import React, { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';
import { Article } from '../types';
import { useAuth } from '../hooks/useAuth';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';

const ArticlesPage: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAuthenticated, user, isAdmin } = useAuth();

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
        <h1 className="text-3xl font-bold">Articles</h1>
        {isAuthenticated && (
          <button
            onClick={() => handleOpenModal()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform transform hover:scale-105"
          >
            Create Article
          </button>
        )}
      </div>

      {loading && <Spinner />}
      {error && <p className="text-red-500 text-center">{error}</p>}
      
      {!loading && !error && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <div key={article.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transform hover:-translate-y-1 transition-transform duration-300">
              <div className="p-6">
                <h2 className="text-xl font-bold mb-2">{article.title}</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-4">{article.content}</p>
                <div className="text-sm text-gray-500">
                  <span>By {article.user.username}</span>
                  <span className="mx-2">&bull;</span>
                  <span>{new Date(article.createdAt).toLocaleDateString()}</span>
                </div>
                 {(isAdmin || (isAuthenticated && user?.id === article.user.id)) && (
                  <div className="mt-4 flex justify-end space-x-2">
                    <button onClick={() => handleOpenModal(article)} className="text-indigo-500 hover:text-indigo-700">Edit</button>
                    <button onClick={() => openDeleteConfirm(article)} className="text-red-500 hover:text-red-700">Delete</button>
                  </div>
                )}
              </div>
            </div>
          ))}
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

export default ArticlesPage;
